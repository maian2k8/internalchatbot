import os
import tempfile
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi.testclient import TestClient

import main


class UserBootstrapTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        self.users_file = os.path.join(self.temp_dir.name, "users.json")
        self.users_file_patch = patch.object(main, "USERS_FILE", self.users_file)
        self.users_file_patch.start()
        self.addCleanup(self.users_file_patch.stop)

    def test_missing_bootstrap_password_creates_no_demo_accounts(self):
        with patch.dict(os.environ, {}, clear=True):
            users = main.load_users()

        self.assertEqual(users, {})
        self.assertEqual(main.load_json(self.users_file, {}), {})

    def test_configured_bootstrap_creates_only_admin_with_configured_password(self):
        with patch.dict(
            os.environ,
            {
                "CORPAI_INITIAL_ADMIN_PASSWORD": "unique-bootstrap-test",
                "CORPAI_INITIAL_ADMIN_ID": "root001",
                "CORPAI_INITIAL_ADMIN_NAME": "Setup Admin",
            },
            clear=True,
        ):
            users = main.load_users()

        self.assertEqual(set(users), {"ROOT001"})
        self.assertEqual(users["ROOT001"]["role"], "admin")
        self.assertTrue(
            main.pwd_context.verify(
                "unique-bootstrap-test",
                users["ROOT001"]["password_hash"],
            )
        )

    def test_blank_bootstrap_password_is_rejected(self):
        with patch.dict(
            os.environ,
            {"CORPAI_INITIAL_ADMIN_PASSWORD": "  "},
            clear=True,
        ):
            with self.assertRaisesRegex(ValueError, "must not be empty"):
                main.load_users()


class FakeCollection:
    def __init__(self):
        self.metadata = {
            "hr-policy.pdf": {
                "file_name": "hr-policy.pdf",
                "access": "hr",
                "allow_download": "role_based",
                "category_tag": "HR",
                "page": 1,
            },
            "it-policy.pdf": {
                "file_name": "it-policy.pdf",
                "access": "it",
                "allow_download": "role_based",
                "category_tag": "IT",
                "page": 1,
            },
            "public-policy.pdf": {
                "file_name": "public-policy.pdf",
                "access": "all",
                "allow_download": "role_based",
                "category_tag": "Internal",
                "page": 1,
            },
            "sales-policy.pdf": {
                "file_name": "sales-policy.pdf",
                "access": "sales",
                "allow_download": "role_based",
                "category_tag": "Sales",
                "page": 1,
            },
            "yes.docx": {
                "file_name": "yes.docx",
                "access": "it",
                "allow_download": "role_based",
                "category_tag": "Internal",
                "page": 1,
            },
        }
        self.last_query_filter = None

    def get(self, where, limit=None):
        filename = where["file_name"]
        metadata = self.metadata.get(filename)
        if metadata is None:
            return {"ids": [], "metadatas": []}
        return {"ids": [filename], "metadatas": [metadata]}

    def update(self, ids, metadatas):
        for metadata in metadatas:
            self.metadata[metadata["file_name"]] = metadata

    def delete(self, ids):
        for file_name in ids:
            self.metadata.pop(file_name, None)

    def query(self, query_embeddings, n_results, where=None):
        self.last_query_filter = where

        def matches_filter(metadata, condition):
            if not condition:
                return True
            if "$and" in condition:
                return all(matches_filter(metadata, item) for item in condition["$and"])
            if "$or" in condition:
                return any(matches_filter(metadata, item) for item in condition["$or"])
            return all(metadata.get(key) == value for key, value in condition.items())

        matches = [
            metadata for metadata in self.metadata.values()
            if matches_filter(metadata, where)
        ][:n_results]
        return {
            "documents": [[
                "lol" if metadata["file_name"] == "yes.docx"
                else f"Authorized text for {metadata['file_name']}"
                for metadata in matches
            ]],
            "metadatas": [matches],
        }


class AuthorizationTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        upload_dir = os.path.join(self.temp_dir.name, "uploaded_docs")
        os.makedirs(upload_dir)
        for filename in (
            "hr-policy.pdf", "it-policy.pdf", "public-policy.pdf",
            "sales-policy.pdf", "yes.docx", "unindexed.pdf",
        ):
            with open(os.path.join(upload_dir, filename), "wb") as file:
                file.write(b"test")
        self.notifications_file = os.path.join(self.temp_dir.name, "notifications.json")

        self.users = {
            "ADMIN01": {
                "name": "Admin",
                "role": "admin",
                "password_hash": main.pwd_context.hash("test-password"),
                "is_active": True,
            },
            "NV001": {
                "name": "HR Employee",
                "role": "hr",
                "password_hash": main.pwd_context.hash("test-password"),
                "is_active": True,
            },
            "NV002": {
                "name": "IT Employee",
                "role": "it",
                "password_hash": main.pwd_context.hash("test-password"),
                "is_active": True,
            },
            "NV003": {
                "name": "skibidi",
                "role": "sales",
                "password_hash": main.pwd_context.hash("test-password"),
                "is_active": True,
            },
        }
        self.collection = FakeCollection()
        patches = (
            patch.object(main, "load_users", side_effect=lambda: self.users),
            patch.object(main, "collection", self.collection),
            patch.object(main, "UPLOAD_DIR", upload_dir),
            patch.object(main, "NOTIFICATIONS_FILE", self.notifications_file),
            patch.object(main, "SESSION_SECRET_FILE", os.path.join(self.temp_dir.name, ".secret")),
        )
        for patcher in patches:
            patcher.start()
            self.addCleanup(patcher.stop)

        self.client = TestClient(main.app)
        self.hr_client = TestClient(main.app)
        self.it_client = TestClient(main.app)
        self.sales_client = TestClient(main.app)

    def login(self, client, user_id):
        response = client.post(
            "/api/login",
            json={"user_id": user_id, "password": "test-password"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("HttpOnly", response.headers["set-cookie"])

    def test_api_requires_a_server_issued_session(self):
        response = self.client.get("/api/documents")
        self.assertEqual(response.status_code, 401)

    def test_read_notifications_can_be_deleted_per_user_and_are_sorted_newest_first(self):
        main.save_json(self.notifications_file, {
            "items": [
                {
                    "id": "older",
                    "type": "meeting",
                    "title": "Older meeting",
                    "message": "",
                    "target_view": "meetings",
                    "created_at": "2026-12-22T09:00:00+00:00",
                    "recipient_user_ids": ["NV001"],
                    "recipient_roles": ["admin"],
                    "read_by": [],
                },
                {
                    "id": "newer",
                    "type": "document",
                    "title": "Newer document",
                    "message": "",
                    "target_view": "database",
                    "created_at": "2026-12-22T10:00:00+00:00",
                    "recipient_user_ids": ["NV001"],
                    "recipient_roles": ["admin"],
                    "read_by": ["NV001"],
                },
            ],
        })
        self.login(self.hr_client, "NV001")

        notifications = self.hr_client.get("/api/notifications").json()
        self.assertEqual([item["id"] for item in notifications["notifications"]], ["newer", "older"])
        self.assertEqual(notifications["unread_count"], 1)
        self.assertEqual(self.hr_client.delete("/api/notifications/older").status_code, 409)

        response = self.hr_client.delete("/api/notifications/newer")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [item["id"] for item in self.hr_client.get("/api/notifications").json()["notifications"]],
            ["older"],
        )

        self.login(self.client, "ADMIN01")
        admin_notifications = self.client.get("/api/notifications").json()["notifications"]
        self.assertEqual({item["id"] for item in admin_notifications}, {"older", "newer"})

    def test_browser_preflight_is_allowed_for_the_frontend_origin(self):
        response = self.client.options(
            "/api/chat",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["access-control-allow-origin"], "http://localhost:5173")
        self.assertEqual(response.headers["access-control-allow-credentials"], "true")

    def test_browser_can_read_unauthenticated_api_errors(self):
        response = self.client.get(
            "/api/session",
            headers={"Origin": "http://127.0.0.1:5173"},
        )
        self.assertEqual(response.status_code, 401)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "http://127.0.0.1:5173",
        )
        self.assertEqual(response.headers["access-control-allow-credentials"], "true")

    def test_document_listing_and_download_ignore_forged_roles(self):
        self.login(self.hr_client, "NV001")

        listing = self.hr_client.get("/api/documents?user_role=admin&user_id=ADMIN01")
        self.assertEqual(listing.status_code, 200)
        self.assertEqual(
            {document["name"] for document in listing.json()["documents"]},
            {"hr-policy.pdf", "public-policy.pdf"},
        )
        self.assertNotIn("storage_info", listing.json())

        self.assertEqual(
            self.hr_client.get("/api/download/hr-policy.pdf?user_role=it").status_code,
            200,
        )
        self.assertEqual(
            self.hr_client.get("/api/download/it-policy.pdf?user_role=admin").status_code,
            404,
        )

    def test_client_role_cannot_grant_admin_mutations(self):
        self.login(self.hr_client, "NV001")
        response = self.hr_client.post(
            "/api/documents/update-meta",
            json={
                "filename": "hr-policy.pdf",
                "category_tag": "HR",
                "access_role": "all",
                "admin_role": "admin",
            },
        )
        self.assertEqual(response.status_code, 403)

        response = self.hr_client.get("/api/admin/users?admin_role=admin")
        self.assertEqual(response.status_code, 403)

    def test_metadata_update_rejects_files_without_indexed_vectors(self):
        self.login(self.client, "ADMIN01")
        response = self.client.post(
            "/api/documents/update-meta",
            json={
                "filename": "unindexed.pdf",
                "category_tag": "Internal",
                "access_role": "it",
                "allow_download": "role_based",
            },
        )
        self.assertEqual(response.status_code, 404)
        self.assertIn("not indexed", response.json()["detail"])

    def test_admin_document_listing_identifies_unindexed_files(self):
        self.login(self.client, "ADMIN01")
        response = self.client.get("/api/documents")
        unindexed = next(
            document for document in response.json()["documents"]
            if document["name"] == "unindexed.pdf"
        )
        self.assertFalse(unindexed["indexed"])
        self.assertEqual(unindexed["chunks"], "Not Indexed")

    def test_document_access_update_syncs_existing_notification_recipients(self):
        main.save_json(self.notifications_file, {
            "items": [{
                "id": "notice-1",
                "type": "document",
                "title": "Tài liệu mới: hr-policy.pdf",
                "message": "HR policy",
                "target_view": "database",
                "created_at": "2026-01-01T00:00:00+00:00",
                "recipient_user_ids": ["NV001", "NV002"],
                "recipient_roles": ["admin"],
                "read_by": [],
            }],
        })
        self.login(self.client, "ADMIN01")

        response = self.client.post(
            "/api/documents/update-meta",
            json={
                "filename": "hr-policy.pdf",
                "category_tag": "HR",
                "access_role": "it",
                "allow_download": "role_based",
            },
        )

        self.assertEqual(response.status_code, 200)
        store = main.load_notification_store()
        self.assertEqual(store["items"][0]["recipient_user_ids"], ["NV002"])
        self.assertEqual(store["items"][0]["recipient_roles"], ["admin"])
        self.assertEqual(store["items"][0]["title"], "Tài liệu đã cập nhật: hr-policy.pdf")
        self.assertEqual(store["items"][0]["resource_id"], "hr-policy.pdf")

    def test_user_creation_notifies_admin_and_the_new_employee(self):
        self.login(self.client, "ADMIN01")
        with patch.object(main, "save_users"):
            response = self.client.post(
                "/api/admin/manage-user",
                json={
                    "user_id": "NV004",
                    "name": "New Employee",
                    "role": "hr",
                    "password": "new-password",
                    "is_active": True,
                },
            )

        self.assertEqual(response.status_code, 200)
        notification = main.load_notification_store()["items"][0]
        self.assertEqual(notification["type"], "employee")
        self.assertEqual(notification["recipient_user_ids"], ["NV004"])
        self.assertEqual(notification["recipient_roles"], ["admin"])
        self.assertEqual(notification["target_view"], "contacts")
        self.assertEqual(self.client.get("/api/notifications").json()["counts"]["employee"], 1)

        self.assertIn("NV004", self.users)
        new_employee_client = TestClient(main.app)
        token = main.create_session_token("NV004")
        visible_notifications = new_employee_client.get(
            "/api/notifications",
            cookies={main.SESSION_COOKIE_NAME: token},
        ).json()["notifications"]
        self.assertEqual([item["id"] for item in visible_notifications], [notification["id"]])

    def test_meeting_update_notifies_current_attendees(self):
        self.login(self.client, "ADMIN01")
        self.login(self.hr_client, "NV001")
        self.login(self.sales_client, "NV003")
        main.save_json(self.notifications_file, {
            "items": [{
                "id": "old-meeting-notice",
                "type": "meeting",
                "title": "Lịch họp mới: Planning",
                "message": "2026-12-23 · 09:00 · Room A",
                "target_view": "meetings",
                "created_at": "2026-12-22T00:00:00+00:00",
                "resource_id": "MTG010",
                "recipient_user_ids": ["NV001"],
                "recipient_roles": ["admin"],
                "read_by": [],
            }],
        })
        meeting = {
            "id": "MTG010",
            "title": "Planning",
            "date": "2026-12-23",
            "start_time": "09:00",
            "end_time": "10:00",
            "location": "Room A",
            "lead": "Admin",
            "secretary": "NV001",
            "secretary_name": "HR Employee",
            "summary": "",
            "attendees": [
                {"user_id": "NV001", "name": "HR Employee", "status": "present", "reason": ""},
            ],
        }

        with patch.object(main, "load_meetings", return_value=[meeting]), \
                patch.object(main, "save_meetings"):
            response = self.client.post(
                "/api/meetings/manage",
                json={
                    **meeting,
                    "title": "Updated planning",
                    "secretary": "NV003",
                    "attendees": [
                        {"user_id": "NV003", "name": "skibidi", "status": "present", "reason": ""},
                    ],
                },
            )

        self.assertEqual(response.status_code, 200)
        notifications = self.hr_client.get("/api/notifications").json()["notifications"]
        self.assertEqual(notifications, [])
        notifications = self.sales_client.get("/api/notifications").json()["notifications"]
        self.assertIn("Updated planning", notifications[0]["title"])
        self.assertEqual(notifications[0]["type"], "meeting")
        self.assertEqual(
            main.load_notification_store()["items"][0]["resource_id"],
            "MTG010",
        )

    def test_document_delete_notifies_users_who_had_access(self):
        self.login(self.client, "ADMIN01")
        metadata_file = os.path.join(self.temp_dir.name, "documents_meta.json")

        with patch.object(main, "DOCS_META_FILE", metadata_file):
            response = self.client.delete("/api/documents/hr-policy.pdf")

        self.assertEqual(response.status_code, 200)
        notification = main.load_notification_store()["items"][0]
        self.assertEqual(notification["type"], "document")
        self.assertEqual(notification["recipient_user_ids"], ["NV001"])
        self.assertEqual(notification["recipient_roles"], ["admin"])
        self.assertEqual(notification["resource_id"], "hr-policy.pdf")

    def test_contacts_include_live_employee_accounts_for_meeting_invites(self):
        self.login(self.client, "ADMIN01")
        contacts = [
            {"user_id": "ADMIN01", "name": "Admin", "email": "admin@corp.com", "department": "Management", "position": "Admin"},
            {"user_id": "NV001", "name": "Old HR Name", "email": "hr@corp.com", "department": "HR", "position": "Manager"},
        ]

        with patch.object(main, "load_contacts", return_value=contacts):
            response = self.client.get("/api/contacts")

        self.assertEqual(response.status_code, 200)
        contacts_by_id = {
            contact["user_id"]: contact
            for contact in response.json()["contacts"]
        }
        self.assertEqual(contacts_by_id["NV001"]["name"], "HR Employee")
        self.assertTrue(contacts_by_id["NV001"]["is_active"])
        self.assertEqual(contacts_by_id["NV003"]["name"], "skibidi")
        self.assertEqual(contacts_by_id["NV003"]["role"], "sales")
        self.assertEqual(contacts_by_id["NV003"]["email"], "")
        self.assertNotIn("password_hash", contacts_by_id["NV003"])

        with patch.object(main, "load_contacts", return_value=contacts), \
                patch.object(main, "load_meetings", return_value=[]), \
                patch.object(main, "save_meetings") as save_meetings:
            response = self.client.post(
                "/api/meetings/manage",
                json={
                    "title": "Team meeting",
                    "date": "2026-12-23",
                    "start_time": "09:00",
                    "end_time": "10:00",
                    "location": "Room A",
                    "attendees": [],
                },
            )

        self.assertEqual(response.status_code, 200)
        saved_attendees = save_meetings.call_args.args[0][0]["attendees"]
        self.assertIn("NV003", {attendee["user_id"] for attendee in saved_attendees})

        self.users["NV003"]["is_active"] = False
        with patch.object(main, "load_contacts", return_value=contacts):
            response = self.client.get("/api/contacts")

        self.assertFalse(
            next(
                contact["is_active"]
                for contact in response.json()["contacts"]
                if contact["user_id"] == "NV003"
            )
        )

    def test_chat_uses_session_role_and_requests_a_concise_response(self):
        self.login(self.hr_client, "NV001")
        prompts = []
        with patch.object(main, "embeddings", SimpleNamespace(embed_query=lambda query: [0.1])), \
                patch.object(main, "llm", SimpleNamespace(invoke=lambda prompt: prompts.append(prompt) or "Answer")):
            response = self.hr_client.post(
                "/api/chat",
                json={
                    "messages": [{"role": "user", "content": "What is the policy?"}],
                    "user_role": "admin",
                    "language": "en",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.collection.last_query_filter, {"$or": [{"access": "all"}, {"access": "hr"}]})
        self.assertEqual([citation["file"] for citation in response.json()["citations"]], [
            "hr-policy.pdf", "public-policy.pdf",
        ])
        self.assertIn("User role: HR", prompts[0])
        self.assertIn("put each key point on its own line", prompts[0])
        self.assertIn("use short bullet points", prompts[0])
        self.assertIn("Do not repeat sources", prompts[0])

    def test_chat_prioritizes_a_named_file_instead_of_other_documents(self):
        self.login(self.client, "ADMIN01")
        prompts = []
        with patch.object(main, "embeddings", SimpleNamespace(embed_query=lambda query: [0.1])), \
                patch.object(main, "llm", SimpleNamespace(invoke=lambda prompt: prompts.append(prompt) or "Short answer")):
            response = self.client.post(
                "/api/chat",
                json={
                    "messages": [{"role": "user", "content": "Can I get the data of yes file?"}],
                    "language": "en",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.collection.last_query_filter, {"file_name": "yes.docx"})
        self.assertEqual(response.json()["response"], "Short answer")
        self.assertIn("[Source: yes.docx", prompts[0])
        self.assertIn("lol", prompts[0])
        self.assertEqual(
            [citation["file"] for citation in response.json()["citations"]],
            ["yes.docx"],
        )

    def test_chat_does_not_retrieve_another_role_file_when_named_file_is_restricted(self):
        self.login(self.sales_client, "NV003")
        with patch.object(main, "embeddings", SimpleNamespace(embed_query=lambda query: [0.1])), \
                patch.object(main, "llm", SimpleNamespace(invoke=lambda prompt: self.fail("Restricted text reached the LLM"))):
            response = self.sales_client.post(
                "/api/chat",
                json={
                    "messages": [{"role": "user", "content": "What is in yes file?"}],
                    "language": "en",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            self.collection.last_query_filter,
            {"$and": [{"file_name": "yes.docx"}, {"$or": [{"access": "all"}, {"access": "sales"}]}]},
        )
        self.assertEqual(response.json()["citations"], [])
        self.assertNotIn("yes.docx", response.json()["response"])

    def test_sales_user_can_retrieve_sales_file(self):
        self.login(self.sales_client, "NV003")
        prompts = []
        with patch.object(main, "embeddings", SimpleNamespace(embed_query=lambda query: [0.1])), \
                patch.object(main, "llm", SimpleNamespace(invoke=lambda prompt: prompts.append(prompt) or "Sales answer")):
            response = self.sales_client.post(
                "/api/chat",
                json={
                    "messages": [{"role": "user", "content": "What is in sales-policy file?"}],
                    "language": "en",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            self.collection.last_query_filter,
            {"$and": [{"file_name": "sales-policy.pdf"}, {"$or": [{"access": "all"}, {"access": "sales"}]}]},
        )
        self.assertEqual(response.json()["response"], "Sales answer")
        self.assertIn("[Source: sales-policy.pdf", prompts[0])
        self.assertEqual(
            [citation["file"] for citation in response.json()["citations"]],
            ["sales-policy.pdf"],
        )

    def test_session_role_is_reloaded_from_the_user_directory(self):
        self.login(self.hr_client, "NV001")
        self.users["NV001"]["role"] = "it"

        listing = self.hr_client.get("/api/documents")
        self.assertEqual(listing.status_code, 200)
        self.assertEqual(
            {document["name"] for document in listing.json()["documents"]},
            {"it-policy.pdf", "public-policy.pdf", "yes.docx"},
        )

    def test_chat_rechecks_document_metadata_before_using_results(self):
        self.login(self.hr_client, "NV001")
        with patch.object(
            main,
            "collection",
            SimpleNamespace(
                query=lambda **kwargs: {
                    "documents": [[
                        "Authorized text",
                        "Unauthorized text",
                        "Public text",
                    ]],
                    "metadatas": [[
                        self.collection.metadata["hr-policy.pdf"],
                        self.collection.metadata["it-policy.pdf"],
                        self.collection.metadata["public-policy.pdf"],
                    ]],
                },
            ),
        ), patch.object(main, "embeddings", SimpleNamespace(embed_query=lambda query: [0.1])), \
                patch.object(main, "llm", SimpleNamespace(invoke=lambda prompt: "Answer")):
            response = self.hr_client.post(
                "/api/chat",
                json={
                    "messages": [{"role": "user", "content": "What is allowed?"}],
                    "language": "en",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            {citation["file"] for citation in response.json()["citations"]},
            {"hr-policy.pdf", "public-policy.pdf"},
        )


if __name__ == "__main__":
    unittest.main()

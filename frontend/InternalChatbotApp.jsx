import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, Database, Upload, Shield, User, Settings, 
  Plus, Send, FileText, Search, Bot, Lock, Menu, X, Download, 
  ChevronDown, Globe, Server, HardDrive, UserPlus, Users, 
  LogOut, Mail, Building, Trash2, CheckCircle, AlertCircle,
  Calendar as CalendarIcon, Clock, CheckSquare, Edit3, CheckCircle2, AlertTriangle, Scissors,
  Sun, Moon, Bell, Check, Filter, Eye, EyeOff, Key, XCircle
} from 'lucide-react';
import LogoCropModal from './components/LogoCropModal.jsx';

const API_BASE_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:8000`;

const apiFetch = async (url, options = {}) => {
  const response = await fetch(url, { ...options, credentials: 'include' });
  const endpoint = String(url);
  if (response.status === 401 && !endpoint.includes('/api/login') && !endpoint.includes('/api/session')) {
    window.dispatchEvent(new Event('corpai-session-expired'));
  }
  return response;
};

function NotificationToast({ notification, icon, typeLabel, timeLabel, onSelect, onDismiss, closeLabel }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);
  const dismissalStarted = useRef(false);
  const autoDismissTimer = useRef(null);
  const exitTimer = useRef(null);

  const dismiss = () => {
    if (dismissalStarted.current) return;
    dismissalStarted.current = true;
    window.clearTimeout(autoDismissTimer.current);
    setIsDismissing(true);
    exitTimer.current = window.setTimeout(() => onDismiss(notification.id), 250);
  };

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsVisible(true));
    autoDismissTimer.current = window.setTimeout(dismiss, 6000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(autoDismissTimer.current);
      window.clearTimeout(exitTimer.current);
    };
  }, [notification.id]);

  return (
    <div
      role="alert"
      className={`overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl transition-all duration-300 dark:border-slate-700 dark:bg-slate-800 ${
        isVisible && !isDismissing ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
      }`}
    >
      <div className="flex items-start gap-3 p-3">
        <button
          type="button"
          onClick={() => {
            dismiss();
            onSelect(notification);
          }}
          className="flex min-w-0 flex-1 gap-3 text-left cursor-pointer"
        >
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-600 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300">
            {icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold text-blue-600 dark:text-blue-300">{typeLabel}</span>
            <span className="mt-0.5 block text-sm font-semibold text-slate-800 dark:text-slate-100">{notification.title}</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-slate-600 dark:text-slate-300">{notification.message}</span>
            <span className="mt-1.5 block text-[11px] text-slate-400">{timeLabel}</span>
          </span>
        </button>
        <button
          type="button"
          onClick={dismiss}
          title={closeLabel}
          aria-label={closeLabel}
          className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="h-1 bg-slate-100 dark:bg-slate-700">
        <div
          className="h-full origin-left bg-blue-500"
          style={{ animation: 'corpai-toast-countdown 6s linear forwards' }}
        />
      </div>
    </div>
  );
}

const normalizeBrandingImageUrl = (url = '') => {
  if (!url) return '';

  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'commons.wikimedia.org' && parsed.pathname.toLowerCase().startsWith('/wiki/file:')) {
      const filename = parsed.pathname.slice('/wiki/file:'.length);
      if (filename) {
        return `https://commons.wikimedia.org/wiki/Special:Redirect/file/${encodeURIComponent(filename)}`;
      }
    }
  } catch {
    if (url.startsWith('/static/')) {
      return `${API_BASE_URL}${url}`;
    }
    return url;
  }

  return url;
};

const ROLES = [
  { id: 'admin', labelVi: 'Quản trị viên', labelEn: 'Administrator', icon: Shield, color: 'text-indigo-400' },
  { id: 'hr', labelVi: 'Nhân sự (HR)', labelEn: 'HR Dept', icon: User, color: 'text-emerald-400' },
  { id: 'it', labelVi: 'Kỹ thuật (IT)', labelEn: 'IT Dept', icon: User, color: 'text-blue-400' },
  { id: 'sales', labelVi: 'Kinh doanh', labelEn: 'Sales', icon: User, color: 'text-amber-400' }
];

const CATEGORY_TAGS = [
  'Nội bộ',
  'Chính sách',
  'Quy trình',
  'Bảo mật',
  'Dự án'
];

const TRANSLATIONS = {
  vi: {
    appTitle: 'CorpAI Hub',
    subTitle: 'Không gian làm việc & trợ lý tri thức nội bộ',
    loginTitle: 'Đăng nhập',
    userIdLabel: 'Mã nhân viên',
    passwordLabel: 'Mật khẩu',
    loginBtn: 'Đăng nhập',
    ssoFooter: 'Xác thực tài khoản nội bộ',
    newChat: 'Cuộc trò chuyện mới',
    database: 'Tài liệu nội bộ',
    userMgmt: 'Nhân viên & phân quyền',
    contacts: 'Danh bạ email',
    adminContacts: 'Quản trị danh bạ',
    brandingSettings: 'Cài đặt thương hiệu',
    meetings: 'Lịch họp',
    tasks: 'Công việc',
    chatHistory: 'Trò chuyện gần đây',
    logout: 'Đăng xuất',
    uploadBtn: 'Tải tài liệu lên',
    placeholder: 'Nhắn cho trợ lý nội bộ... (Enter để gửi, Shift+Enter xuống dòng)',
    securityFooter: 'Chạy cục bộ trên Ollama (qwen2.5:0.5b) · Dữ liệu lưu trong mạng nội bộ.',
    airGapped: 'Nội bộ · Ollama',
    download: 'Tải file gốc',
    thinking: 'Đang tra cứu dữ liệu nội bộ...',
    page: 'Trang',
    docTableTitle: 'Kho tài liệu nội bộ',
    userTableTitle: 'Nhân viên & phân quyền',
    searchPlaceholder: 'Tìm kiếm tài liệu',
    searchHint: 'Gợi ý tìm kiếm nhanh:',
    filterFormatAll: 'Tất cả định dạng',
    filterTagAll: 'Tất cả nhãn nội dung',
    filterAccessAll: 'Tất cả phân quyền',
    filterAccessAllowed: 'Tất cả được phép xem',
    filterAccessShared: 'Chung (ALL)',
    filterAccessMyDept: 'Bộ phận của tôi',
    resetFilters: 'Xóa bộ lọc',
    showingResults: 'Hiển thị',
    noMatchingDocs: 'Không tìm thấy tài liệu phù hợp với bộ lọc hoặc từ khóa hiện tại.',
    colName: 'Tên tài liệu',
    colType: 'Định dạng',
    colTag: 'Nhãn',
    colDate: 'Ngày cập nhật',
    colAccess: 'Quyền truy cập AI',
    colStatus: 'Chỉ mục vector',
    colAction: 'Thao tác',
    statTotal: 'Tổng tài liệu',
    statIndexed: 'Đã lập chỉ mục',
    statStorage: 'Dung lượng lưu trữ',
    
    // TASK DASHBOARD
    taskTitle: 'Quản lý công việc',
    btnNewTask: 'Tạo công việc mới',
    statTotalTasks: 'Tổng công việc',
    statInProgress: 'Đang thực hiện',
    statCompleted: 'Đã hoàn thành',
    statTodo: 'Chưa bắt đầu',
    taskStatusTodo: 'Chưa hoàn thành',
    taskStatusInProgress: 'Đang làm',
    taskStatusCompleted: 'Hoàn thành',
    filterTaskStatus: 'Lọc theo Trạng thái:',
    noMatchingTasks: 'Không có công việc nào phù hợp với bộ lọc hiện tại.',
    filterDept: 'Phòng ban:',
    allDepts: 'Tất cả',
    taskAssignee: 'Phụ trách',
    taskTeam: 'Phòng ban',
    taskDeadline: 'Hạn chót',
    modalTaskTitle: 'Phân công công việc mới',
    taskNameInput: 'Tên công việc',
    taskDescInput: 'Mô tả chi tiết',
    taskDeptInput: 'Phòng ban phụ trách',
    taskPriorityInput: 'Mức độ ưu tiên',
    taskAssigneeNameInput: 'Người thực hiện',
    btnConfirmTask: 'Tạo công việc',
    
    // MEETINGS & CALENDAR
    meetingTitle: 'Lịch cuộc họp',
    btnNewMeeting: 'Tạo lịch họp',
    prevMonth: 'Tháng trước',
    today: 'Hôm nay',
    nextMonth: 'Tháng sau',
    mtgSavedCount: 'cuộc họp',
    dayMon: 'T2', dayTue: 'T3', dayWed: 'T4', dayThu: 'T5', dayFri: 'T6', daySat: 'T7', daySun: 'CN',
    modalMeetingTitle: 'Lên lịch cuộc họp mới',
    mtgTitleInput: 'Tiêu đề cuộc họp',
    mtgDateInput: 'Ngày diễn ra',
    mtgLocationInput: 'Phòng họp / Địa điểm',
    mtgStartInput: 'Giờ bắt đầu',
    mtgEndInput: 'Giờ kết thúc',
    mtgLeadInput: 'Người chủ trì',
    mtgSecretaryInput: 'Thư ký biên bản',
    btnConfirmMeeting: 'Lưu lịch họp',
    trackingTitle: 'Điểm danh thành viên tham dự',
    presentCount: 'Có mặt:',
    absentCount: 'Vắng mặt:',
    colAttendance: 'Điểm danh',
    colUserId: 'Mã NV',
    colFullName: 'Họ và tên',
    colStatusPresent: 'Trạng thái',
    colAbsentReason: 'Lý do vắng mặt',
    mtgSummaryTitle: 'Nội dung & kết luận cuộc họp',
    btnExportWord: 'Xuất biên bản (.docx)',
    btnSaveAllTracking: 'Lưu cập nhật',
    btnSavingTracking: 'Đang lưu...',

    // CONTACTS & EMAIL
    contactsTitle: 'Danh bạ nội bộ',
    adminContactsTitle: 'Quản trị danh bạ email',
    searchContactPlaceholder: 'Tìm theo tên, email, mã NV hoặc phòng ban...',
    colEmail: 'Email',
    colDepartment: 'Phòng ban',
    colPosition: 'Chức vụ',
    searchUserPlaceholder: 'Tìm theo Mã NV, Họ tên, Email, Chức vụ hoặc Quyền...',
    foundUsers: 'Tìm thấy',
    usersUnit: 'nhân viên',
    noMatchingUsers: 'Không tìm thấy nhân viên phù hợp với từ khóa.',
    showPasswords: 'Hiện mật khẩu',
    hidePasswords: 'Ẩn mật khẩu',
    confirmDeleteUser: 'XÁC NHẬN XÓA TÀI KHOẢN:\n\nBạn có chắc chắn muốn xóa vĩnh viễn tài khoản {id} ({name}) khỏi hệ thống?',
    alertCannotDeleteAdmin: 'Không thể xóa tài khoản Admin tối cao hoặc tài khoản đang đăng nhập!',
    passwordKeepPlaceholder: 'Để trống nếu giữ nguyên',
    passwordInputPlaceholder: 'Nhập mật khẩu',

    // COMMON & NAV
    switchToLight: 'Chuyển sang giao diện Sáng',
    switchToDark: 'Chuyển sang giao diện Tối',
    openMenu: 'Mở menu',
    closeMenu: 'Đóng menu',
    sendMessage: 'Gửi tin nhắn',
    mobileNavLabel: 'Điều hướng nhanh trên điện thoại',
    adminSection: 'Quản trị',
    navChat: 'Chat',
    navDocs: 'Tài liệu',
    navTasks: 'Công việc',
    navMeetings: 'Lịch họp',
    navMenu: 'Menu',
    save: 'Lưu',
    add: 'Thêm',
    cancel: 'Hủy',
    edit: 'Sửa',
    update: 'Cập nhật',
    delete: 'Xóa',
    saving: 'Đang lưu...',
    saveChanges: 'Lưu thay đổi',

    // LOGIN
    loginUserIdPlaceholder: 'NV001 hoặc ADMIN01',
    loginPasswordPlaceholder: 'Nhập mật khẩu',
    loginMissingFields: 'Vui lòng nhập đầy đủ Mã nhân viên và Mật khẩu!',
    loginFailed: 'Đăng nhập thất bại!',
    backendConnectError: 'Không thể kết nối tới máy chủ Backend!',

    // CHAT
    sampleChatTitle: 'Hỏi về ngày nghỉ phép',
    chatGreetingPrefix: 'Xin chào',
    chatGreetingFallback: 'bạn',
    chatWelcomeSubtitle: 'Tra cứu nhanh tài liệu nội bộ, lịch họp, công việc và danh bạ nhân sự.',
    quickPrompts: [
      'Sắp tới tôi có lịch họp gì?',
      'Danh sách công việc đang thực hiện',
      'Cho tôi danh bạ email nhân sự',
      'Tóm tắt tài liệu nội bộ hiện có'
    ],
    youLabel: 'Bạn',
    aiAssistantLabel: 'Trợ lý AI',
    viewOnly: 'Chỉ xem',
    chatConnectError: 'Lỗi: Không thể kết nối với máy chủ Ollama/FastAPI nội bộ.',

    // DATABASE & UPLOAD MODAL
    docsUnit: 'tài liệu',
    storageTotalPrefix: 'Tổng',
    colDownloadPolicy: 'Tải file gốc',
    allStaff: 'Tất cả nhân viên',
    adminOnly: 'Chỉ quản trị viên',
    adminOnlyShort: 'Chỉ quản trị',
    downloadRoleBased: 'Theo phòng ban',
    downloadRoleBasedAdmin: 'Theo phòng ban & quản trị',
    askOnlyTooltip: 'Chỉ được hỏi AI, không được tải file',
    deleteDocTooltip: 'Gỡ tài liệu khỏi hệ thống',
    unsavedChanges: 'thay đổi chưa lưu',
    uploadModalTitle: 'Tải tài liệu lên kho tri thức',
    uploadSelectFileLabel: 'Chọn tệp (.pdf, .docx, .xlsx, .xls, .txt)',
    chooseFileBtn: 'Chọn tệp',
    noFileChosen: 'Chưa chọn tệp',
    uploadCategoryLabel: 'Nhãn phân loại',
    uploadAccessLabel: 'Quyền truy cập AI',
    uploadDownloadLabel: 'Quyền tải file gốc',
    uploadSubmitBtn: 'Tải lên & lập chỉ mục',
    uploadSubmittingBtn: 'Đang xử lý & lập chỉ mục...',
    categoryTags: {
      'Nội bộ': 'Nội bộ',
      'Chính sách': 'Chính sách',
      'Quy trình': 'Quy trình',
      'Bảo mật': 'Bảo mật',
      'Dự án': 'Dự án'
    },

    // TASKS EXTRA
    priorities: {
      'Gấp': 'Gấp',
      'Urgent': 'Gấp',
      'Cao': 'Cao',
      'High': 'Cao',
      'Trung bình': 'Trung bình',
      'Medium': 'Trung bình',
      'Thấp': 'Thấp',
      'Low': 'Thấp'
    },
    statOnHold: 'Tạm dừng',
    taskNamePlaceholder: 'Ví dụ: Nâng cấp máy chủ dữ liệu quý 4',
    taskDescPlaceholder: 'Mô tả yêu cầu và đầu ra công việc...',
    taskDeptAll: 'Toàn công ty',
    taskAssigneePlaceholder: 'Nhập tên người thực hiện',

    // MEETINGS EXTRA
    mtgTitlePlaceholder: 'Ví dụ: Họp đánh giá dự án AI quý 4',
    mtgLocationPlaceholder: 'Ví dụ: Phòng họp A - Tầng 3',
    defaultMeetingLocation: 'Phòng họp A - Tầng 3',
    mtgLeadPlaceholder: 'Nhập tên người chủ trì',
    mtgSecretaryPlaceholder: 'Nhập tên thư ký biên bản',
    mtgAttendeeRoleFilter: 'Lọc theo vai trò',
    mtgAllRoles: 'Tất cả vai trò',
    mtgUnassignedRole: 'Chưa phân vai trò',
    mtgAttendees: 'Người tham dự',
    mtgSelectFiltered: 'Chọn tất cả đang hiển thị',
    mtgClearAttendees: 'Bỏ chọn',
    mtgNoAttendees: 'Không có nhân viên trong vai trò này',
    mtgSelected: 'đã chọn',
    unassigned: 'Chưa chọn',
    statusPresent: 'Có mặt',
    statusAbsent: 'Vắng mặt',
    absentReasonPlaceholder: 'Nhập lý do...',
    noReasonDefault: 'Chưa nhập lý do',
    mtgSummaryPlaceholder: 'Ghi nhận nội dung chính và kết luận cuộc họp...',
    deleteReadNotification: 'Xóa thông báo đã đọc',
    notificationDeleteError: 'Không thể xóa thông báo.',
    notificationsTitle: 'Thông báo',
    notificationsUnread: 'chưa đọc',
    notificationsMarkAllRead: 'Đánh dấu tất cả đã đọc',
    notificationsClose: 'Đóng thông báo',
    notificationsLoadError: 'Không thể tải thông báo.',
    notificationsUpdateError: 'Không thể cập nhật thông báo.',
    notificationsEmptyTitle: 'Bạn đã xem hết thông báo.',
    notificationsEmptySubtitle: 'Tài liệu, lịch họp và công việc mới sẽ xuất hiện tại đây.',
    notIndexedLabel: 'Chưa lập chỉ mục',
    notIndexedTooltip: 'Tải lại tệp này để lập chỉ mục và phân quyền truy cập.',
    alertExportPdfError: 'Không thể xuất báo cáo PDF!',
    alertAdminOnlyScheduleMeeting: 'Chỉ quản trị viên mới có quyền lên lịch cuộc họp!',
    updateLabel: 'Cập nhật',

    // CONTACTS & USERS EXTRA
    editContactTitle: 'Chỉnh sửa liên hệ email',
    addContactTitle: 'Thêm liên hệ email mới',
    fullNamePlaceholder: 'Ví dụ: Nguyễn Văn C',
    positionPlaceholder: 'Ví dụ: Chuyên viên cao cấp',
    addEmailBtn: 'Thêm email',
    foundEmailsText: 'Tìm thấy {count} email',
    statTotalEmails: 'Tổng tài khoản email',
    companyEmailList: 'Danh sách email toàn công ty',
    localJsonStorage: 'Lưu trữ nội bộ · JSON',
    editUserTitle: 'Chỉnh sửa thông tin nhân viên',
    addUserTitle: 'Thêm tài khoản nhân viên mới',
    roleRbacLabel: 'Vai trò (RBAC)',
    statusActive: 'Đang hoạt động',
    statusInactive: 'Đã khóa',
    toggleStatusTooltip: 'Đổi trạng thái',

    // BRANDING
    brandingCompanyName: 'Tên doanh nghiệp',
    brandingLogoUrl: 'URL Logo',
    brandingUploadFromDevice: 'Tải từ máy',
    brandingEditCropBtn: 'Chỉnh / Cắt',
    brandingEditCropTooltip: 'Cắt, thu phóng và xoay logo',
    brandingWatermarkUrl: 'URL Watermark nền',
    brandingWatermarkOpacity: 'Độ rõ Watermark nền',
    brandingWatermarkFit: 'Kiểu hiển thị hình nền',
    brandingFitCover: 'Phủ kín nền (phù hợp ảnh nền)',
    brandingFitContain: 'Vừa khung ở giữa (phù hợp logo)',
    brandingSidebarColor: 'Màu thanh điều hướng bên trái',
    brandingRightSidebarColor: 'Màu thanh truy cập nhanh bên phải',
    rightQuickAccessLabel: 'Thanh truy cập nhanh',
    brandingPreviewSidebar: 'Xem trước Logo trên thanh bên',
    brandingAdjustCrop: 'Căn chỉnh / Cắt',
    brandingPreviewWatermark: 'Xem trước Watermark nền',
    brandingNoWatermark: 'Chưa có hình nền',
    brandingSampleMessage: 'Tin nhắn mẫu trên nền',
    brandingSaveBtn: 'Lưu cấu hình thương hiệu',

    // ALERTS & CONFIRMS
    alertBrandingSaved: 'Đã cập nhật nhận diện thương hiệu thành công!',
    alertSaveConfigError: 'Lỗi khi lưu cấu hình: ',
    alertUploadBrandingError: 'Lỗi khi tải hình thương hiệu: ',
    alertAdminOnlyDeleteDoc: 'Chỉ quản trị viên mới có quyền gỡ tài liệu khỏi CSDL!',
    confirmDeleteDoc: "XÁC NHẬN GỠ TÀI LIỆU:\n\nBạn có chắc chắn muốn gỡ vĩnh viễn tài liệu '{file}'?\nThao tác này sẽ xóa file gốc và toàn bộ chỉ mục vector.",
    alertErrorPrefix: 'Lỗi: ',
    alertUserValidation: 'Vui lòng điền đầy đủ Mã nhân viên và Họ tên!',
    alertCannotDeactivateAdmin: 'Không thể vô hiệu hóa tài khoản Admin tối cao!',
    actionReactivate: 'KÍCH HOẠT LẠI',
    actionDeactivate: 'DỪNG HOẠT ĐỘNG',
    confirmToggleUserStatus: 'Bạn có chắc muốn {action} tài khoản {id} ({name})?',
    alertStatusUpdateError: 'Lỗi khi cập nhật trạng thái!',
    alertAdminOnlyEdit: 'Chỉ quản trị viên mới có quyền chỉnh sửa!',
    alertDocMetaSaved: 'Đã lưu toàn bộ thay đổi vào CSDL thành công!',
    alertDocMetaSaveError: 'Lỗi khi lưu thay đổi!',
    alertTrackingSaved: 'Đã lưu tất cả thông tin điểm danh & tóm tắt cuộc họp!',
    alertMeetingTitleRequired: 'Vui lòng nhập tiêu đề cuộc họp!',
    alertMeetingScheduled: 'Đã lên lịch cuộc họp thành công!',
    alertExportWordError: 'Lỗi khi xuất file Word: ',
    alertTaskAssigned: 'Đã phân công công việc mới thành công!',
    alertUpdateError: 'Lỗi cập nhật!',
    confirmDeleteTask: 'Bạn có chắc muốn xóa công việc {id}?',
    alertDeleteTaskError: 'Lỗi xóa công việc!',
    alertContactValidation: 'Vui lòng điền đầy đủ Mã nhân viên và Email!',
    confirmDeleteContact: 'Bạn có chắc chắn muốn xóa nhân viên {id} khỏi danh bạ email không?',
    alertUploadError: 'Lỗi tải lên: ',
    alertUploadProcessError: 'Không thể xử lý tài liệu',
    alertDownloadError: 'Lỗi tải file!'
  },
  en: {
    appTitle: 'CorpAI Hub',
    subTitle: 'Internal workplace & knowledge assistant',
    loginTitle: 'Sign in',
    userIdLabel: 'Employee ID',
    passwordLabel: 'Password',
    loginBtn: 'Sign in',
    ssoFooter: 'Internal account authentication',
    newChat: 'New chat',
    database: 'Documents',
    userMgmt: 'People & access',
    contacts: 'Directory',
    adminContacts: 'Directory admin',
    brandingSettings: 'Workspace branding',
    meetings: 'Meetings',
    tasks: 'Tasks',
    chatHistory: 'Recent chats',
    logout: 'Sign out',
    uploadBtn: 'Upload file',
    placeholder: 'Message internal assistant... (Enter to send, Shift+Enter for new line)',
    securityFooter: 'Running locally on Ollama (qwen2.5:0.5b) · Internal data stays on-premise.',
    airGapped: 'Local · Ollama',
    download: 'Download',
    thinking: 'Searching internal workspace...',
    page: 'Page',
    docTableTitle: 'Internal documents',
    userTableTitle: 'People & access',
    searchPlaceholder: 'Search documents',
    searchHint: 'Quick search tips:',
    filterFormatAll: 'All formats',
    filterTagAll: 'All category tags',
    filterAccessAll: 'All access roles',
    filterAccessAllowed: 'All accessible',
    filterAccessShared: 'Shared (ALL)',
    filterAccessMyDept: 'My department',
    resetFilters: 'Reset filters',
    showingResults: 'Showing',
    noMatchingDocs: 'No documents match the current filters or search query.',
    colName: 'Document',
    colType: 'Format',
    colTag: 'Tag',
    colDate: 'Updated',
    colAccess: 'AI access',
    colStatus: 'Vector index',
    colAction: 'Actions',
    statTotal: 'Total files',
    statIndexed: 'Indexed',
    statStorage: 'Storage used',

    // TASK DASHBOARD
    taskTitle: 'Tasks',
    btnNewTask: 'New task',
    statTotalTasks: 'Total tasks',
    statInProgress: 'In progress',
    statCompleted: 'Completed',
    statTodo: 'To do',
    taskStatusTodo: 'Not completed',
    taskStatusInProgress: 'In progress',
    taskStatusCompleted: 'Completed',
    filterTaskStatus: 'Filter by Status:',
    noMatchingTasks: 'No tasks match the current filters.',
    filterDept: 'Department:',
    allDepts: 'All',
    taskAssignee: 'Assignee',
    taskTeam: 'Department',
    taskDeadline: 'Due date',
    modalTaskTitle: 'Create task',
    taskNameInput: 'Title',
    taskDescInput: 'Description',
    taskDeptInput: 'Department',
    taskPriorityInput: 'Priority',
    taskAssigneeNameInput: 'Assignee name',
    btnConfirmTask: 'Create task',

    // MEETINGS & CALENDAR
    meetingTitle: 'Meetings',
    btnNewMeeting: 'Schedule meeting',
    prevMonth: 'Previous',
    today: 'Today',
    nextMonth: 'Next',
    mtgSavedCount: 'meetings',
    dayMon: 'Mon', dayTue: 'Tue', dayWed: 'Wed', dayThu: 'Thu', dayFri: 'Fri', daySat: 'Sat', daySun: 'Sun',
    modalMeetingTitle: 'Schedule meeting',
    mtgTitleInput: 'Title',
    mtgDateInput: 'Date',
    mtgLocationInput: 'Room / Location',
    mtgStartInput: 'Start time',
    mtgEndInput: 'End time',
    mtgLeadInput: 'Host',
    mtgSecretaryInput: 'Note taker',
    btnConfirmMeeting: 'Save meeting',
    trackingTitle: 'Attendance roster',
    presentCount: 'Present:',
    absentCount: 'Absent:',
    colAttendance: 'Present',
    colUserId: 'ID',
    colFullName: 'Full name',
    colStatusPresent: 'Status',
    colAbsentReason: 'Absence note',
    mtgSummaryTitle: 'Meeting notes & decisions',
    btnExportWord: 'Export minutes (.docx)',
    btnSaveAllTracking: 'Save changes',
    btnSavingTracking: 'Saving...',

    // CONTACTS & EMAIL
    contactsTitle: 'Directory',
    adminContactsTitle: 'Directory admin',
    searchContactPlaceholder: 'Search by name, email, ID, or department...',
    colEmail: 'Email',
    colDepartment: 'Department',
    colPosition: 'Role',
    searchUserPlaceholder: 'Search by ID, Name, Email, Position or Role...',
    foundUsers: 'Found',
    usersUnit: 'employees',
    noMatchingUsers: 'No employees match your search.',
    showPasswords: 'Show passwords',
    hidePasswords: 'Hide passwords',
    confirmDeleteUser: 'CONFIRM DELETE ACCOUNT:\n\nAre you sure you want to permanently delete {id} ({name})?',
    alertCannotDeleteAdmin: 'Cannot delete the super Admin account or the currently signed-in account!',
    passwordKeepPlaceholder: 'Leave blank to keep current',
    passwordInputPlaceholder: 'Enter password',

    // COMMON & NAV
    switchToLight: 'Switch to Light mode',
    switchToDark: 'Switch to Dark mode',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    sendMessage: 'Send message',
    mobileNavLabel: 'Mobile quick navigation',
    adminSection: 'Administration',
    navChat: 'Chat',
    navDocs: 'Docs',
    navTasks: 'Tasks',
    navMeetings: 'Meetings',
    navMenu: 'Menu',
    save: 'Save',
    add: 'Add',
    cancel: 'Cancel',
    edit: 'Edit',
    update: 'Update',
    delete: 'Delete',
    saving: 'Saving...',
    saveChanges: 'Save changes',

    // LOGIN
    loginUserIdPlaceholder: 'NV001 or ADMIN01',
    loginPasswordPlaceholder: 'Enter password',
    loginMissingFields: 'Please enter Employee ID and Password!',
    loginFailed: 'Login failed!',
    backendConnectError: 'Cannot connect to Backend Server!',

    // CHAT
    sampleChatTitle: 'Leave Policy Inquiry',
    chatGreetingPrefix: 'Hello',
    chatGreetingFallback: 'there',
    chatWelcomeSubtitle: 'Search internal documents, meeting schedules, tasks, and staff contacts.',
    quickPrompts: [
      'What upcoming meetings do I have?',
      'Show tasks currently in progress',
      'List the internal staff email directory',
      'Summarize our uploaded internal documents'
    ],
    youLabel: 'You',
    aiAssistantLabel: 'AI Assistant',
    viewOnly: 'View only',
    chatConnectError: 'Error: Cannot connect to local Ollama/FastAPI server.',

    // DATABASE & UPLOAD MODAL
    docsUnit: 'files',
    storageTotalPrefix: 'Total',
    colDownloadPolicy: 'Download access',
    allStaff: 'All employees',
    adminOnly: 'Admins only',
    adminOnlyShort: 'Admin only',
    downloadRoleBased: 'By department',
    downloadRoleBasedAdmin: 'By department & admin',
    askOnlyTooltip: 'AI Q&A only, download disabled',
    deleteDocTooltip: 'Remove document from system',
    unsavedChanges: 'unsaved changes',
    uploadModalTitle: 'Upload document to knowledge base',
    uploadSelectFileLabel: 'Select file (.pdf, .docx, .xlsx, .xls, .txt)',
    chooseFileBtn: 'Choose file',
    noFileChosen: 'No file chosen',
    uploadCategoryLabel: 'Category tag',
    uploadAccessLabel: 'AI access permission',
    uploadDownloadLabel: 'Original file download policy',
    uploadSubmitBtn: 'Upload & index',
    uploadSubmittingBtn: 'Processing & indexing...',
    categoryTags: {
      'Nội bộ': 'Internal',
      'Chính sách': 'Policy',
      'Quy trình': 'Process',
      'Bảo mật': 'Security',
      'Dự án': 'Project'
    },

    // TASKS EXTRA
    priorities: {
      'Gấp': 'Urgent',
      'Urgent': 'Urgent',
      'Cao': 'High',
      'High': 'High',
      'Trung bình': 'Medium',
      'Medium': 'Medium',
      'Thấp': 'Low',
      'Low': 'Low'
    },
    statOnHold: 'On hold',
    taskNamePlaceholder: 'e.g. Q4 database server upgrade',
    taskDescPlaceholder: 'Describe requirements and expected deliverables...',
    taskDeptAll: 'Company-wide',
    taskAssigneePlaceholder: 'Enter assignee name',

    // MEETINGS EXTRA
    mtgTitlePlaceholder: 'e.g. Q4 AI project review meeting',
    mtgLocationPlaceholder: 'e.g. Meeting Room A - Floor 3',
    defaultMeetingLocation: 'Meeting Room A - Floor 3',
    mtgLeadPlaceholder: 'Enter meeting host',
    mtgSecretaryPlaceholder: 'Enter note taker',
    mtgAttendeeRoleFilter: 'Filter by role',
    mtgAllRoles: 'All roles',
    mtgUnassignedRole: 'Unassigned',
    mtgAttendees: 'Attendees',
    mtgSelectFiltered: 'Select all shown',
    mtgClearAttendees: 'Clear selection',
    mtgNoAttendees: 'No employees in this role',
    mtgSelected: 'selected',
    unassigned: 'Unassigned',
    statusPresent: 'Present',
    statusAbsent: 'Absent',
    absentReasonPlaceholder: 'Enter reason...',
    noReasonDefault: 'No reason provided',
    mtgSummaryPlaceholder: 'Record key discussion points and decisions...',
    deleteReadNotification: 'Delete read notification',
    notificationDeleteError: 'Unable to delete notification.',
    notificationsTitle: 'Notifications',
    notificationsUnread: 'unread',
    notificationsMarkAllRead: 'Mark all as read',
    notificationsClose: 'Close notifications',
    notificationsLoadError: 'Unable to load notifications.',
    notificationsUpdateError: 'Unable to update notifications.',
    notificationsEmptyTitle: "You're all caught up.",
    notificationsEmptySubtitle: 'New files, meetings, and tasks will appear here.',
    notIndexedLabel: 'Not indexed',
    notIndexedTooltip: 'Re-upload this file to index it and assign access.',
    alertExportPdfError: 'Unable to export PDF report!',
    alertAdminOnlyScheduleMeeting: 'Only administrators can schedule meetings!',
    updateLabel: 'Update',

    // CONTACTS & USERS EXTRA
    editContactTitle: 'Edit email contact',
    addContactTitle: 'Add new email contact',
    fullNamePlaceholder: 'e.g. Alex Carter',
    positionPlaceholder: 'e.g. Senior Specialist',
    addEmailBtn: 'Add email',
    foundEmailsText: 'Found {count} emails',
    statTotalEmails: 'Total email accounts',
    companyEmailList: 'Company-wide email directory',
    localJsonStorage: 'Local storage · JSON',
    editUserTitle: 'Edit employee details',
    addUserTitle: 'Add new employee account',
    roleRbacLabel: 'Role (RBAC)',
    statusActive: 'Active',
    statusInactive: 'Inactive',
    toggleStatusTooltip: 'Toggle status',

    // BRANDING
    brandingCompanyName: 'Company name',
    brandingLogoUrl: 'Logo URL',
    brandingUploadFromDevice: 'Upload file',
    brandingEditCropBtn: 'Edit / Crop',
    brandingEditCropTooltip: 'Crop, zoom, and rotate logo',
    brandingWatermarkUrl: 'Background watermark URL',
    brandingWatermarkOpacity: 'Watermark opacity',
    brandingWatermarkFit: 'Background display mode',
    brandingFitCover: 'Fill background (best for photos)',
    brandingFitContain: 'Fit centered (best for logos)',
    brandingSidebarColor: 'Left sidebar color',
    brandingRightSidebarColor: 'Right quick-access bar color',
    rightQuickAccessLabel: 'Quick access bar',
    brandingPreviewSidebar: 'Sidebar logo preview',
    brandingAdjustCrop: 'Adjust / Crop',
    brandingPreviewWatermark: 'Background watermark preview',
    brandingNoWatermark: 'No background image set',
    brandingSampleMessage: 'Sample message over background',
    brandingSaveBtn: 'Save branding settings',

    // ALERTS & CONFIRMS
    alertBrandingSaved: 'Branding settings updated successfully!',
    alertSaveConfigError: 'Failed to save settings: ',
    alertUploadBrandingError: 'Failed to upload branding image: ',
    alertAdminOnlyDeleteDoc: 'Only administrators can remove documents from the database!',
    confirmDeleteDoc: "CONFIRM DOCUMENT REMOVAL:\n\nAre you sure you want to permanently remove '{file}'?\nThis will delete the original file and all vector chunks.",
    alertErrorPrefix: 'Error: ',
    alertUserValidation: 'Please enter both Employee ID and Full Name!',
    alertCannotDeactivateAdmin: 'Cannot deactivate the primary Administrator account!',
    actionReactivate: 'REACTIVATE',
    actionDeactivate: 'DEACTIVATE',
    confirmToggleUserStatus: 'Are you sure you want to {action} account {id} ({name})?',
    alertStatusUpdateError: 'Failed to update status!',
    alertAdminOnlyEdit: 'Only administrators can edit this!',
    alertDocMetaSaved: 'All changes saved to the database successfully!',
    alertDocMetaSaveError: 'Failed to save changes!',
    alertTrackingSaved: 'Saved all attendance and meeting summary details!',
    alertMeetingTitleRequired: 'Please enter a meeting title!',
    alertMeetingScheduled: 'Meeting scheduled successfully!',
    alertExportWordError: 'Failed to export Word file: ',
    alertTaskAssigned: 'New task assigned successfully!',
    alertUpdateError: 'Update failed!',
    confirmDeleteTask: 'Are you sure you want to delete task {id}?',
    alertDeleteTaskError: 'Failed to delete task!',
    alertContactValidation: 'Please enter both Employee ID and Email!',
    confirmDeleteContact: 'Are you sure you want to remove employee {id} from the email directory?',
    alertUploadError: 'Upload error: ',
    alertUploadProcessError: 'Unable to process document',
    alertDownloadError: 'Failed to download file!'
  },
  de: {
    appTitle: 'CorpAI Hub',
    subTitle: 'Interner Arbeitsbereich & Wissensassistent',
    loginTitle: 'Anmeldung',
    userIdLabel: 'Mitarbeiter-ID',
    passwordLabel: 'Passwort',
    loginBtn: 'Anmelden',
    ssoFooter: 'Interne Konto-Authentifizierung',
    newChat: 'Neuer Chat',
    database: 'Wissensdatenbank',
    userMgmt: 'Benutzer & Rechte',
    contacts: 'E-Mail-Verzeichnis',
    adminContacts: 'Verzeichnis-Admin',
    brandingSettings: 'Markeneinstellungen',
    meetings: 'Besprechungen',
    tasks: 'Aufgaben',
    chatHistory: 'Letzte Chats',
    logout: 'Abmelden',
    uploadBtn: 'Dokument hochladen',
    placeholder: 'Nachricht an internen Assistenten... (Enter zum Senden, Shift+Enter für Zeilenumbruch)',
    securityFooter: 'Läuft lokal über Ollama (qwen2.5:0.5b) · Interne Daten bleiben im Unternehmensnetz.',
    airGapped: 'Lokal · Ollama',
    download: 'Herunterladen',
    thinking: 'Interne Daten werden durchsucht...',
    page: 'Seite',
    docTableTitle: 'Interne Wissensdatenbank',
    userTableTitle: 'Benutzer & Zugriffsrechte',
    searchPlaceholder: 'Dokumente suchen',
    searchHint: 'Suchtipps:',
    filterFormatAll: 'Alle Formate',
    filterTagAll: 'Alle Kategorie-Tags',
    filterAccessAll: 'Alle Zugriffsrechte',
    filterAccessAllowed: 'Alle zugänglichen',
    filterAccessShared: 'Allgemein (ALL)',
    filterAccessMyDept: 'Meine Abteilung',
    resetFilters: 'Filter zurücksetzen',
    showingResults: 'Anzeige',
    noMatchingDocs: 'Keine Dokumente entsprechen den aktuellen Filtern oder der Suche.',
    colName: 'Dokument',
    colType: 'Format',
    colTag: 'Kategorie',
    colDate: 'Aktualisiert',
    colAccess: 'KI-Zugriff',
    colStatus: 'Vektor-Index',
    colAction: 'Aktionen',
    statTotal: 'Dokumente gesamt',
    statIndexed: 'Indiziert',
    statStorage: 'Speicherverbrauch',

    // TASK DASHBOARD
    taskTitle: 'Aufgabenverwaltung',
    btnNewTask: 'Neue Aufgabe',
    statTotalTasks: 'Aufgaben gesamt',
    statInProgress: 'In Bearbeitung',
    statCompleted: 'Abgeschlossen',
    statTodo: 'Offen',
    taskStatusTodo: 'Nicht abgeschlossen',
    taskStatusInProgress: 'In Bearbeitung',
    taskStatusCompleted: 'Abgeschlossen',
    filterTaskStatus: 'Nach Status filtern:',
    noMatchingTasks: 'Keine Aufgaben entsprechen den aktuellen Filtern.',
    filterDept: 'Abteilung:',
    allDepts: 'Alle',
    taskAssignee: 'Zugewiesen an',
    taskTeam: 'Abteilung',
    taskDeadline: 'Frist',
    modalTaskTitle: 'Neue Aufgabe zuweisen',
    taskNameInput: 'Aufgabenname',
    taskDescInput: 'Detaillierte Beschreibung',
    taskDeptInput: 'Abteilung',
    taskPriorityInput: 'Priorität',
    taskAssigneeNameInput: 'Name des Bearbeiters',
    btnConfirmTask: 'Aufgabe erstellen',

    // MEETINGS & CALENDAR
    meetingTitle: 'Besprechungskalender',
    btnNewMeeting: 'Termin planen',
    prevMonth: 'Vorheriger',
    today: 'Heute',
    nextMonth: 'Nächster',
    mtgSavedCount: 'Termine',
    dayMon: 'Mo', dayTue: 'Di', dayWed: 'Mi', dayThu: 'Do', dayFri: 'Fr', daySat: 'Sa', daySun: 'So',
    modalMeetingTitle: 'Neues Treffen planen',
    mtgTitleInput: 'Titel des Treffens',
    mtgDateInput: 'Datum',
    mtgLocationInput: 'Ort / Raum',
    mtgStartInput: 'Startzeit',
    mtgEndInput: 'Endzeit',
    mtgLeadInput: 'Leitung',
    mtgSecretaryInput: 'Schriftführer',
    btnConfirmMeeting: 'Termin speichern',
    trackingTitle: 'Anwesenheitsliste',
    presentCount: 'Anwesend:',
    absentCount: 'Abwesend:',
    colAttendance: 'Anwesenheit',
    colUserId: 'ID',
    colFullName: 'Vollständiger Name',
    colStatusPresent: 'Status',
    colAbsentReason: 'Grund für Abwesenheit',
    mtgSummaryTitle: 'Zusammenfassung & Beschlüsse',
    btnExportWord: 'Protokoll exportieren (.docx)',
    btnSaveAllTracking: 'Änderungen speichern',
    btnSavingTracking: 'Speichern...',

    // CONTACTS & EMAIL
    contactsTitle: 'E-Mail-Verzeichnis',
    adminContactsTitle: 'Verzeichnis-Verwaltung',
    searchContactPlaceholder: 'Nach Name, E-Mail, ID oder Abteilung suchen...',
    colEmail: 'E-Mail',
    colDepartment: 'Abteilung',
    colPosition: 'Position',
    searchUserPlaceholder: 'Suche nach ID, Name, E-Mail, Position oder Rolle...',
    foundUsers: 'Gefunden',
    usersUnit: 'Mitarbeiter',
    noMatchingUsers: 'Keine Mitarbeiter entsprechen Ihrer Suche.',
    showPasswords: 'Passwörter anzeigen',
    hidePasswords: 'Passwörter verbergen',
    confirmDeleteUser: 'KONTO LÖSCHEN:\n\nMöchten Sie das Konto {id} ({name}) wirklich dauerhaft löschen?',
    alertCannotDeleteAdmin: 'Das Admin-Hauptkonto oder das aktuell angemeldete Konto kann nicht gelöscht werden!',
    passwordKeepPlaceholder: 'Leer lassen zum Beibehalten',
    passwordInputPlaceholder: 'Passwort eingeben',

    // COMMON & NAV
    switchToLight: 'Zum hellen Modus wechseln',
    switchToDark: 'Zum dunklen Modus wechseln',
    openMenu: 'Menü öffnen',
    closeMenu: 'Menü schließen',
    sendMessage: 'Nachricht senden',
    mobileNavLabel: 'Mobile Schnellnavigation',
    adminSection: 'Verwaltung',
    navChat: 'Chat',
    navDocs: 'Dokumente',
    navTasks: 'Aufgaben',
    navMeetings: 'Termine',
    navMenu: 'Menü',
    save: 'Speichern',
    add: 'Hinzufügen',
    cancel: 'Abbrechen',
    edit: 'Bearbeiten',
    update: 'Aktualisieren',
    delete: 'Löschen',
    saving: 'Speichern...',
    saveChanges: 'Änderungen speichern',

    // LOGIN
    loginUserIdPlaceholder: 'NV001 oder ADMIN01',
    loginPasswordPlaceholder: 'Passwort eingeben',
    loginMissingFields: 'Bitte Mitarbeiter-ID und Passwort eingeben!',
    loginFailed: 'Anmeldung fehlgeschlagen!',
    backendConnectError: 'Verbindung zum Backend-Server fehlgeschlagen!',

    // CHAT
    sampleChatTitle: 'Urlaubsrichtlinie anfragen',
    chatGreetingPrefix: 'Hallo',
    chatGreetingFallback: 'willkommen',
    chatWelcomeSubtitle: 'Schnelle Suche in internen Dokumenten, Besprechungen, Aufgaben und im Mitarbeiterverzeichnis.',
    quickPrompts: [
      'Welche bevorstehenden Besprechungen habe ich?',
      'Aktuell laufende Aufgaben anzeigen',
      'Internes E-Mail-Verzeichnis der Mitarbeiter anzeigen',
      'Hochgeladene interne Dokumente zusammenfassen'
    ],
    youLabel: 'Sie',
    aiAssistantLabel: 'KI-Assistent',
    viewOnly: 'Nur Ansicht',
    chatConnectError: 'Fehler: Verbindung zum lokalen Ollama/FastAPI-Server nicht möglich.',

    // DATABASE & UPLOAD MODAL
    docsUnit: 'Dokumente',
    storageTotalPrefix: 'Gesamt',
    colDownloadPolicy: 'Download-Zugriff',
    allStaff: 'Alle Mitarbeiter',
    adminOnly: 'Nur Administratoren',
    adminOnlyShort: 'Nur Admin',
    downloadRoleBased: 'Nach Abteilung',
    downloadRoleBasedAdmin: 'Nach Abteilung & Admin',
    askOnlyTooltip: 'Nur KI-Abfrage, Download deaktiviert',
    deleteDocTooltip: 'Dokument aus dem System entfernen',
    unsavedChanges: 'ungespeicherte Änderungen',
    uploadModalTitle: 'Dokument in Wissensdatenbank hochladen',
    uploadSelectFileLabel: 'Datei auswählen (.pdf, .docx, .xlsx, .xls, .txt)',
    chooseFileBtn: 'Datei wählen',
    noFileChosen: 'Keine Datei ausgewählt',
    uploadCategoryLabel: 'Kategorie-Tag',
    uploadAccessLabel: 'KI-Zugriffsrechte',
    uploadDownloadLabel: 'Download-Berechtigung',
    uploadSubmitBtn: 'Hochladen & indizieren',
    uploadSubmittingBtn: 'Verarbeiten & indizieren...',
    categoryTags: {
      'Nội bộ': 'Intern',
      'Chính sách': 'Richtlinie',
      'Quy trình': 'Prozess',
      'Bảo mật': 'Sicherheit',
      'Dự án': 'Projekt'
    },

    // TASKS EXTRA
    priorities: {
      'Gấp': 'Dringend',
      'Urgent': 'Dringend',
      'Cao': 'Hoch',
      'High': 'Hoch',
      'Trung bình': 'Mittel',
      'Medium': 'Mittel',
      'Thấp': 'Niedrig',
      'Low': 'Niedrig'
    },
    statOnHold: 'Pausiert',
    taskNamePlaceholder: 'z. B. Upgrade des Datenbankservers Q4',
    taskDescPlaceholder: 'Anforderungen und erwartete Ergebnisse beschreiben...',
    taskDeptAll: 'Unternehmensweit',
    taskAssigneePlaceholder: 'Namen des Bearbeiters eingeben',

    // MEETINGS EXTRA
    mtgTitlePlaceholder: 'z. B. Q4-Projektbewertung KI',
    mtgLocationPlaceholder: 'z. B. Konferenzraum A - 3. OG',
    defaultMeetingLocation: 'Konferenzraum A - 3. OG',
    mtgLeadPlaceholder: 'Besprechungsleiter eingeben',
    mtgSecretaryPlaceholder: 'Schriftführer eingeben',
    mtgAttendeeRoleFilter: 'Nach Rolle filtern',
    mtgAllRoles: 'Alle Rollen',
    mtgUnassignedRole: 'Nicht zugewiesen',
    mtgAttendees: 'Teilnehmer',
    mtgSelectFiltered: 'Alle angezeigten auswählen',
    mtgClearAttendees: 'Auswahl aufheben',
    mtgNoAttendees: 'Keine Mitarbeiter in dieser Rolle',
    mtgSelected: 'ausgewählt',
    unassigned: 'Nicht zugewiesen',
    statusPresent: 'Anwesend',
    statusAbsent: 'Abwesend',
    absentReasonPlaceholder: 'Grund eingeben...',
    noReasonDefault: 'Kein Grund angegeben',
    mtgSummaryPlaceholder: 'Wichtige Punkte und Beschlüsse festhalten...',
    deleteReadNotification: 'Gelesene Benachrichtigung löschen',
    notificationDeleteError: 'Benachrichtigung konnte nicht gelöscht werden.',
    notificationsTitle: 'Benachrichtigungen',
    notificationsUnread: 'ungelesen',
    notificationsMarkAllRead: 'Alle als gelesen markieren',
    notificationsClose: 'Benachrichtigungen schließen',
    notificationsLoadError: 'Benachrichtigungen konnten nicht geladen werden.',
    notificationsUpdateError: 'Benachrichtigungen konnten nicht aktualisiert werden.',
    notificationsEmptyTitle: 'Alles ist auf dem neuesten Stand.',
    notificationsEmptySubtitle: 'Neue Dateien, Termine und Aufgaben erscheinen hier.',
    notIndexedLabel: 'Nicht indiziert',
    notIndexedTooltip: 'Laden Sie diese Datei erneut hoch, um sie zu indizieren und Zugriffsrechte festzulegen.',
    alertExportPdfError: 'PDF-Bericht konnte nicht exportiert werden!',
    alertAdminOnlyScheduleMeeting: 'Nur Administratoren dürfen Besprechungen planen!',
    updateLabel: 'Aktualisierung',

    // CONTACTS & USERS EXTRA
    editContactTitle: 'E-Mail-Kontakt bearbeiten',
    addContactTitle: 'Neuen E-Mail-Kontakt hinzufügen',
    fullNamePlaceholder: 'z. B. Max Mustermann',
    positionPlaceholder: 'z. B. Senior Spezialist',
    addEmailBtn: 'E-Mail hinzufügen',
    foundEmailsText: '{count} E-Mails gefunden',
    statTotalEmails: 'E-Mail-Konten gesamt',
    companyEmailList: 'Unternehmensweites E-Mail-Verzeichnis',
    localJsonStorage: 'Lokaler Speicher · JSON',
    editUserTitle: 'Mitarbeiterdaten bearbeiten',
    addUserTitle: 'Neues Benutzerkonto anlegen',
    roleRbacLabel: 'Rolle (RBAC)',
    statusActive: 'Aktiv',
    statusInactive: 'Inaktiv',
    toggleStatusTooltip: 'Status umschalten',

    // BRANDING
    brandingCompanyName: 'Unternehmensname',
    brandingLogoUrl: 'Logo-URL',
    brandingUploadFromDevice: 'Vom Gerät laden',
    brandingEditCropBtn: 'Bearbeiten',
    brandingEditCropTooltip: 'Logo zuschneiden, zoomen und drehen',
    brandingWatermarkUrl: 'Hintergrund-Wasserzeichen-URL',
    brandingWatermarkOpacity: 'Wasserzeichen-Deckkraft',
    brandingWatermarkFit: 'Hintergrund-Anzeigemodus',
    brandingFitCover: 'Ausfüllen (ideal für Hintergrundbilder)',
    brandingFitContain: 'Zentriert einpassen (ideal für Logos)',
    brandingSidebarColor: 'Farbe der linken Seitenleiste',
    brandingRightSidebarColor: 'Farbe der rechten Schnellzugriffsleiste',
    rightQuickAccessLabel: 'Schnellzugriffsleiste',
    brandingPreviewSidebar: 'Logo-Vorschau in der Seitenleiste',
    brandingAdjustCrop: 'Anpassen / Zuschneiden',
    brandingPreviewWatermark: 'Vorschau Hintergrund-Wasserzeichen',
    brandingNoWatermark: 'Kein Hintergrundbild festgelegt',
    brandingSampleMessage: 'Beispielnachricht auf Hintergrund',
    brandingSaveBtn: 'Markeneinstellungen speichern',

    // ALERTS & CONFIRMS
    alertBrandingSaved: 'Markeneinstellungen erfolgreich aktualisiert!',
    alertSaveConfigError: 'Fehler beim Speichern der Einstellungen: ',
    alertUploadBrandingError: 'Fehler beim Hochladen des Bildes: ',
    alertAdminOnlyDeleteDoc: 'Nur Administratoren dürfen Dokumente aus der Datenbank entfernen!',
    confirmDeleteDoc: "DOKUMENT LÖSCHEN BESTÄTIGEN:\n\nMöchten Sie '{file}' wirklich dauerhaft entfernen?\nOriginaldatei und alle Vektor-Chunks werden gelöscht.",
    alertErrorPrefix: 'Fehler: ',
    alertUserValidation: 'Bitte Mitarbeiter-ID und vollständigen Namen eingeben!',
    alertCannotDeactivateAdmin: 'Das Haupt-Administratorkonto kann nicht deaktiviert werden!',
    actionReactivate: 'REAKTIVIEREN',
    actionDeactivate: 'DEAKTIVIEREN',
    confirmToggleUserStatus: 'Möchten Sie das Konto {id} ({name}) wirklich {action}?',
    alertStatusUpdateError: 'Fehler beim Aktualisieren des Status!',
    alertAdminOnlyEdit: 'Nur Administratoren dürfen dies bearbeiten!',
    alertDocMetaSaved: 'Alle Änderungen wurden erfolgreich gespeichert!',
    alertDocMetaSaveError: 'Fehler beim Speichern der Änderungen!',
    alertTrackingSaved: 'Anwesenheitsliste und Besprechungsprotokoll gespeichert!',
    alertMeetingTitleRequired: 'Bitte geben Sie einen Titel für das Treffen ein!',
    alertMeetingScheduled: 'Treffen erfolgreich geplant!',
    alertExportWordError: 'Fehler beim Word-Export: ',
    alertTaskAssigned: 'Neue Aufgabe erfolgreich zugewiesen!',
    alertUpdateError: 'Aktualisierung fehlgeschlagen!',
    confirmDeleteTask: 'Möchten Sie die Aufgabe {id} wirklich löschen?',
    alertDeleteTaskError: 'Fehler beim Löschen der Aufgabe!',
    alertContactValidation: 'Bitte Mitarbeiter-ID und E-Mail eingeben!',
    confirmDeleteContact: 'Möchten Sie Mitarbeiter {id} wirklich aus dem E-Mail-Verzeichnis entfernen?',
    alertUploadError: 'Upload-Fehler: ',
    alertUploadProcessError: 'Dokument konnte nicht verarbeitet werden',
    alertDownloadError: 'Fehler beim Herunterladen der Datei!'
  }
};

const normalizeSearchText = (str = '') =>
  String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

const getFileExtension = (fileName = '') => {
  const idx = String(fileName).lastIndexOf('.');
  if (idx <= 0 || idx === String(fileName).length - 1) return '';
  return String(fileName).slice(idx + 1).toLowerCase();
};

const normalizeFileFormat = (doc = {}) => {
  const ext = getFileExtension(doc.name || '');
  if (ext === 'pdf') return 'PDF';
  if (ext === 'doc' || ext === 'docx') return 'Word';
  if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return 'Excel';
  if (ext === 'ppt' || ext === 'pptx') return 'PowerPoint';
  if (ext === 'txt' || ext === 'md') return 'Text';

  const rawType = String(doc.type || '').trim();
  const typeLower = rawType.toLowerCase();
  if (typeLower === 'pdf') return 'PDF';
  if (typeLower === 'word' || typeLower === 'doc' || typeLower === 'docx') return 'Word';
  if (typeLower === 'excel' || typeLower === 'xls' || typeLower === 'xlsx' || typeLower === 'csv') return 'Excel';
  if (typeLower === 'powerpoint' || typeLower === 'ppt' || typeLower === 'pptx') return 'PowerPoint';
  if (typeLower === 'text' || typeLower === 'txt' || typeLower === 'md') return 'Text';

  if (ext) return ext.toUpperCase();
  return rawType || 'Other';
};

const escapeRegExp = (str = '') => str.replace(/[.+^${}()|[\]\\]/g, '\\$&');

const matchWildcard = (text, stem, pattern) => {
  const regexBody = escapeRegExp(pattern).replace(/\*/g, '.*').replace(/\?/g, '.');
  if (pattern.startsWith('*.') || pattern.includes('.')) {
    return new RegExp(`^${regexBody}$`).test(text);
  }
  return new RegExp(`^${regexBody}`).test(text) || new RegExp(`^${regexBody}$`).test(stem);
};

const tokenizeWindowsQuery = (rawQuery = '') => {
  const tokens = [];
  const pattern = /(-?"[^"]*"|[^\s]+)/g;
  let match;
  while ((match = pattern.exec(String(rawQuery).trim())) !== null) {
    let raw = match[1];
    let negated = false;
    if (raw.startsWith('-') && raw.length > 1) {
      negated = true;
      raw = raw.slice(1);
    }
    let quoted = false;
    if (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2) {
      quoted = true;
      raw = raw.slice(1, -1);
    }
    const value = raw.trim();
    if (!value) continue;
    tokens.push({ value, negated, quoted });
  }
  return tokens;
};

const matchesWindowsFileSearch = (doc, rawQuery) => {
  const trimmed = String(rawQuery || '').trim();
  if (!trimmed) return true;

  const tokens = tokenizeWindowsQuery(trimmed);
  if (tokens.length === 0) return true;

  const normalizedName = normalizeSearchText(doc?.name || '');
  const stem = normalizedName.replace(/\.[^.]+$/, '');
  const normalizedSpaced = normalizedName.replace(/[_\-.]+/g, ' ');
  const ext = getFileExtension(doc?.name || '');
  const formatNorm = normalizeSearchText(normalizeFileFormat(doc));
  const tagNorm = normalizeSearchText(doc?.tag || '');

  return tokens.every(({ value, negated, quoted }) => {
    const normVal = normalizeSearchText(value);
    let matched = false;

    const filterMatch = !quoted ? value.match(/^(ext|type|kind):\.?(.+)$/i) : null;
    if (filterMatch) {
      const target = normalizeSearchText(filterMatch[2]);
      matched = ext === target || formatNorm === target;
    } else if (!quoted && value.startsWith('.') && value.length > 1 && !value.includes('*') && !value.includes('?')) {
      matched = normalizedName.endsWith(normVal);
    } else if (!quoted && (value.includes('*') || value.includes('?'))) {
      matched = matchWildcard(normalizedName, stem, normVal);
    } else if (quoted) {
      matched = normalizedName.includes(normVal) || normalizedSpaced.includes(normVal);
    } else {
      matched = normalizedName.includes(normVal) || normalizedSpaced.includes(normVal) || tagNorm.includes(normVal);
    }

    return negated ? !matched : matched;
  });
};

const scoreWindowsSearchMatch = (doc, rawQuery) => {
  const q = normalizeSearchText(String(rawQuery || '').trim());
  if (!q) return 0;

  const normalizedName = normalizeSearchText(doc?.name || '');
  const stem = normalizedName.replace(/\.[^.]+$/, '');
  const normalizedSpaced = normalizedName.replace(/[_\-.]+/g, ' ');

  if (normalizedName === q || stem === q) return 100;
  if (normalizedName.startsWith(q) || stem.startsWith(q)) return 80;
  if (normalizedSpaced.startsWith(q)) return 70;
  if (stem.includes(q)) return 50;
  if (normalizedName.includes(q) || normalizedSpaced.includes(q)) return 30;
  return 10;
};

export default function InternalChatbotApp() {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('corpai_lang');
      return saved && TRANSLATIONS[saved] ? saved : 'vi';
    } catch {
      return 'vi';
    }
  }); // 'vi' | 'en' | 'de'
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('corpai_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const t = TRANSLATIONS[lang] || TRANSLATIONS.vi;

  useEffect(() => {
    try {
      localStorage.setItem('corpai_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const getCategoryTagLabel = (tag) => t.categoryTags?.[tag] || tag;
  const getPriorityLabel = (priority) => t.priorities?.[priority] || priority;
  const getChatDisplayTitle = (chat) => {
    if (!chat) return t.newChat;
    if (chat.isInitialSample && (!chat.messages || chat.messages.length === 0)) return t.sampleChatTitle;
    if (chat.isDefaultNewChat && (!chat.messages || chat.messages.length === 0)) return t.newChat;
    return chat.title || t.newChat;
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('corpai_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  const navigateToView = async (nextView) => {
    const notificationType = {
      database: 'document',
      meetings: 'meeting',
      tasks: 'task',
      users: currentRole === 'admin' ? 'employee' : null
    }[nextView];
    let notificationUpdateFailed = false;

    if (notificationType && unreadCountFor(notificationType) > 0) {
      try {
        await markNotificationRead(null, notificationType);
      } catch (error) {
        console.error('Unable to mark view notifications as read:', error);
        setNotificationError(t.notificationsUpdateError);
        setIsNotificationSidebarOpen(true);
        notificationUpdateFailed = true;
      }
    }

    setView(nextView);
    setSidebarOpen(false);
    if (!notificationUpdateFailed) setIsNotificationSidebarOpen(false);
  };

  const renderThemeToggleButton = () => (
    <button
      type="button"
      onClick={toggleDarkMode}
      className="flex items-center justify-center gap-1 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 sm:py-1.5 sm:px-2.5 rounded-lg transition-colors border border-slate-200 font-medium cursor-pointer"
      title={darkMode ? t.switchToLight : t.switchToDark}
      aria-label={darkMode ? t.switchToLight : t.switchToDark}
    >
      {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
    </button>
  );

  const getSidebarNavBtnClass = (isActive) =>
    `w-full flex items-center justify-between gap-2.5 py-2.5 px-3.5 rounded-xl border transition-colors duration-150 text-sm font-medium cursor-pointer text-left ${
      isActive
        ? 'bg-[#1456F0]/25 border-[#3370FF]/70 text-white shadow-md shadow-black/30'
        : 'bg-white/[0.06] hover:bg-white/[0.11] border-white/[0.09] hover:border-white/[0.16] text-slate-200 hover:text-white shadow-sm shadow-black/20'
    }`;
    // 1. Thêm State lưu cấu hình Logo, Hình nền mờ và Notifications
  const [branding, setBranding] = useState({
    logoUrl: '',
    bgWatermarkUrl: '',
    companyName: 'CorpAI Hub',
    leftSidebarColor: '#0f172a',
    rightSidebarColor: '#ffffff',
    watermarkOpacity: 0.25,
    watermarkFit: 'cover',
    logoTransform: { x: 0, y: 0, zoom: 1, rotation: 0 }
  });
  const [showLogoCropModal, setShowLogoCropModal] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [toastNotifications, setToastNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState('');
  const [isNotificationSidebarOpen, setIsNotificationSidebarOpen] = useState(false);
  const seenNotificationIds = useRef(null);

  // 2. Fetch cấu hình cài đặt từ Backend khi vừa mở App
  useEffect(() => {
    apiFetch(`${API_BASE_URL}/api/admin/brand-settings`)
      .then(res => res.json())
      .then(data => {
        if (data) {
          setBranding({
            logoUrl: normalizeBrandingImageUrl(data.logo_url || ''),
            bgWatermarkUrl: normalizeBrandingImageUrl(data.watermark_url || data.bg_watermark_url || ''),
            companyName: data.company_name || 'CorpAI Hub',
            leftSidebarColor: data.sidebar_left_color || data.left_sidebar_color || '#0f172a',
            rightSidebarColor: data.sidebar_right_color || data.right_sidebar_color || '#ffffff',
            watermarkOpacity: typeof data.watermark_opacity === 'number' ? data.watermark_opacity : 0.25,
            watermarkFit: data.watermark_fit === 'contain' ? 'contain' : 'cover',
            logoTransform: data.logo_transform || { x: 0, y: 0, zoom: 1, rotation: 0 }
          });
        }
      })
      .catch(err => console.log("Chưa cài đặt branding custom:", err));
  }, []);

  const handleSaveBranding = async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/admin/brand-settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logo_url: normalizeBrandingImageUrl(branding.logoUrl),
          watermark_url: normalizeBrandingImageUrl(branding.bgWatermarkUrl),
          company_name: branding.companyName,
          sidebar_left_color: branding.leftSidebarColor,
          sidebar_right_color: branding.rightSidebarColor,
          watermark_opacity: branding.watermarkOpacity,
          watermark_fit: branding.watermarkFit,
          logo_transform: branding.logoTransform
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const saved = await response.json();
      if (saved.settings) {
        setBranding(prev => ({
          ...prev,
          logoUrl: saved.settings.logo_url || '',
          bgWatermarkUrl: saved.settings.watermark_url || saved.settings.bg_watermark_url || '',
          leftSidebarColor: saved.settings.sidebar_left_color || saved.settings.left_sidebar_color || prev.leftSidebarColor,
          rightSidebarColor: saved.settings.sidebar_right_color || saved.settings.right_sidebar_color || prev.rightSidebarColor,
          watermarkOpacity: typeof saved.settings.watermark_opacity === 'number' ? saved.settings.watermark_opacity : prev.watermarkOpacity,
          watermarkFit: saved.settings.watermark_fit === 'contain' ? 'contain' : 'cover',
          logoTransform: saved.settings.logo_transform || prev.logoTransform
        }));
      }
      alert(t.alertBrandingSaved);
    } catch (err) {
      alert(t.alertSaveConfigError + err.message);
    }
  };

  const handleBrandingAssetUpload = async (event, field) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/admin/upload-branding-asset`, {
        method: 'POST',
        body: formData
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      const assetUrl = normalizeBrandingImageUrl(data.url || '');
      setBranding(prev => ({
        ...prev,
        [field]: assetUrl,
        ...(field === 'logoUrl' ? { logoTransform: { x: 0, y: 0, zoom: 1, rotation: 0 } } : {})
      }));
    } catch (err) {
      alert(t.alertUploadBrandingError + err.message);
    } finally {
      event.target.value = '';
    }
  };

  const handleApplyCroppedLogo = async (blob) => {
    const formData = new FormData();
    formData.append('file', blob, 'cropped_logo.png');

    const response = await apiFetch(`${API_BASE_URL}/api/admin/upload-branding-asset`, {
      method: 'POST',
      body: formData
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const croppedUrl = normalizeBrandingImageUrl(data.url || '');
    setBranding(prev => ({
      ...prev,
      logoUrl: croppedUrl,
      logoTransform: { x: 0, y: 0, zoom: 1, rotation: 0 }
    }));
    setShowLogoCropModal(false);
  };

  const handleApplyLogoTransformFallback = (transform) => {
    setBranding(prev => ({
      ...prev,
      logoTransform: transform
    }));
    setShowLogoCropModal(false);
  };

  const getLogoImageStyle = () => {
    const tf = branding.logoTransform || { x: 0, y: 0, zoom: 1, rotation: 0 };
    if (!tf.x && !tf.y && tf.zoom === 1 && !tf.rotation) return undefined;
    return {
      transform: `translate(${tf.x}%, ${tf.y}%) rotate(${tf.rotation}deg) scale(${tf.zoom})`,
      transformOrigin: 'center center',
    };
  };
   

  // STATE ĐO LƯỜNG DUNG LƯỢNG LƯU TRỮ THỰC TẾ
  const [storageInfo, setStorageInfo] = useState({
    vector_db_size: '0 B',
    uploaded_files_size: '0 B',
    total_storage_size: '0 B'
  });

  // STATE ĐĂNG NHẬP
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [loginUserId, setLoginUserId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showForgotPasswordBtn, setShowForgotPasswordBtn] = useState(false);
  const [approvedResetInfo, setApprovedResetInfo] = useState(null);
  const [resetFlow, setResetFlow] = useState(() => {
    try {
      const saved = sessionStorage.getItem('corpai_pending_reset');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [passwordResetRequests, setPasswordResetRequests] = useState([]);

  const [currentRole, setCurrentRole] = useState('hr');
  const [view, setView] = useState('chat'); // 'chat' | 'database' | 'users' | 'contacts' | 'admin-contacts' | 'meetings' | 'tasks'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [docFormatFilter, setDocFormatFilter] = useState('all');
  const [docTagFilter, setDocTagFilter] = useState('all');
  const [docAccessFilter, setDocAccessFilter] = useState('all_allowed');
  const [isUploading, setIsUploading] = useState(false);

  // STATE METADATA PENDING CHANGES
  const [pendingDocChanges, setPendingDocChanges] = useState({});
  const [isSavingDocs, setIsSavingDocs] = useState(false);

  // STATE MODAL UPLOAD TÀI LIỆU
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFileObj, setUploadFileObj] = useState(null);
  const [uploadCategoryTag, setUploadCategoryTag] = useState('Nội bộ');
  const [uploadAccessRole, setUploadAccessRole] = useState('all');
  const [uploadAllowDownload, setUploadAllowDownload] = useState('role_based'); // 'role_based' | 'all' | 'admin_only'

  // STATE DANH SÁCH DỮ LIỆU
  const [documents, setDocuments] = useState([]);
  const [userList, setUserList] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [contactSearch, setContactSearch] = useState('');

  // STATE CUỘC HỌP & LỊCH ĐỘNG
  const [meetings, setMeetings] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [summaryInput, setSummaryInput] = useState('');
  const [trackingAttendees, setTrackingAttendees] = useState([]);
  const [isSavingAllTracking, setIsSavingAllTracking] = useState(false);
  const [attendeeRoleFilter, setAttendeeRoleFilter] = useState('all');

  const today = new Date();
  const todayDateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [showCreateMeetingModal, setShowCreateMeetingModal] = useState(false);
  const [newMeetingForm, setNewMeetingForm] = useState({
    title: '',
    date: todayDateStr,
    start_time: '09:00',
    end_time: '10:30',
    location: '',
    lead: '',
    secretary: 'NV001',
    secretary_name: '',
    attendees: []
  });

  // STATE TASK DASHBOARD
  const [tasks, setTasks] = useState([]);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [taskFilterDept, setTaskFilterDept] = useState('all');
  const [taskFilterStatus, setTaskFilterStatus] = useState('all');
  const [newTaskForm, setNewTaskForm] = useState({
    title: '',
    description: '',
    department: 'it',
    assignee_id: 'NV002',
    assignee_name: '',
    priority: 'Trung bình',
    deadline: '2026-10-25'
  });

  // STATE FORM USER & CONTACT
  const [selectedUser, setSelectedUser] = useState({ user_id: '', name: '', email: '', position: '', role: 'hr', password: '', is_active: true });
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [showUserPasswords, setShowUserPasswords] = useState(true);
  const [selectedContact, setSelectedContact] = useState({ user_id: '', name: '', email: '', department: 'Kỹ thuật (IT)', position: '' });
  const [isEditingContact, setIsEditingContact] = useState(false);

  // STATE CHAT RAG
  const [chats, setChats] = useState([
    {
      id: 'chat-1',
      title: '',
      isInitialSample: true,
      messages: []
    }
  ]);
  const [activeChatId, setActiveChatId] = useState('chat-1');
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const activeChat = chats.find(c => c.id === activeChatId) || { messages: [] };
  const activeContacts = contacts.filter(contact => contact.is_active !== false);
  const visibleAttendeeContacts = activeContacts.filter(contact => {
    if (attendeeRoleFilter === 'all') return true;
    if (attendeeRoleFilter === 'unassigned') return !contact.role;
    return contact.role === attendeeRoleFilter;
  });

  const clearPrivateAppData = () => {
    setDocuments([]);
    setStorageInfo({ vector_db_size: '0 B', uploaded_files_size: '0 B', total_storage_size: '0 B' });
    setUserList([]);
    setContacts([]);
    setMeetings([]);
    setTasks([]);
    setNotifications([]);
    setToastNotifications([]);
    seenNotificationIds.current = null;
    setNotificationError('');
    setIsNotificationSidebarOpen(false);
    setChats([{ id: 'chat-1', title: '', isInitialSample: true, messages: [] }]);
    setActiveChatId('chat-1');
    setSelectedMeeting(null);
    setShowMeetingModal(false);
    setShowCreateMeetingModal(false);
    setShowCreateTaskModal(false);
    setShowUploadModal(false);
    setPendingDocChanges({});
    setCurrentRole('hr');
  };

  useEffect(() => {
    let active = true;
    apiFetch(`${API_BASE_URL}/api/session`)
      .then(response => {
        if (!response.ok) throw new Error(`Session validation failed (${response.status})`);
        return response.json();
      })
      .then(data => {
        if (!active) return;
        setUserInfo(data.user);
        setCurrentRole(data.user.role);
        setIsLoggedIn(true);
        localStorage.setItem('corpai_user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('corpai_user');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleExpiredSession = () => {
      localStorage.removeItem('corpai_user');
      setIsLoggedIn(false);
      setUserInfo(null);
      clearPrivateAppData();
      setView('chat');
    };
    window.addEventListener('corpai-session-expired', handleExpiredSession);
    return () => window.removeEventListener('corpai-session-expired', handleExpiredSession);
  }, []);

  useEffect(() => {
    if (!isLoggedIn || !userInfo?.user_id) return undefined;

    const refreshSession = async () => {
      try {
        const response = await apiFetch(`${API_BASE_URL}/api/session`);
        if (response.status === 401) {
          window.dispatchEvent(new Event('corpai-session-expired'));
          return;
        }
        if (!response.ok) throw new Error(`Session refresh failed (${response.status})`);

        const data = await response.json();
        setUserInfo(data.user);
        setCurrentRole(data.user.role);
        localStorage.setItem('corpai_user', JSON.stringify(data.user));
      } catch (error) {
        console.error('Unable to refresh employee session:', error);
      }
    };

    const intervalId = window.setInterval(refreshSession, 20000);
    return () => window.clearInterval(intervalId);
  }, [isLoggedIn, userInfo?.user_id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat.messages, isTyping]);

  // HÀM ĐỔI NGÔN NGỮ CÓ XOAY VÒNG (VI -> EN -> DE -> VI)
  const toggleLanguage = () => {
    if (lang === 'vi') setLang('en');
    else if (lang === 'en') setLang('de');
    else setLang('vi');
  };

  // HÀM ĐĂNG NHẬP
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!loginUserId.trim() || !loginPassword.trim()) {
      setLoginError(t.loginMissingFields);
      return;
    }

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: loginUserId.trim(),
          password: loginPassword.trim()
        })
      });

      const data = await response.json();

      if (response.ok) {
        setUserInfo(data.user);
        setCurrentRole(data.user.role);
        setIsLoggedIn(true);
        localStorage.setItem('corpai_user', JSON.stringify(data.user));
        setLoginPassword('');
        setShowForgotPasswordBtn(false);
        setApprovedResetInfo(null);
        setResetFlow(null);
        sessionStorage.removeItem('corpai_pending_reset');
      } else {
        setLoginError(data.detail || t.loginFailed);
        if (data.can_reset_password && data.reset_request_id && data.reset_token) {
          setApprovedResetInfo({
            stage: 'approved',
            requestId: data.reset_request_id,
            resetToken: data.reset_token,
            userId: data.user_id || loginUserId.trim().toUpperCase(),
            userName: data.user_name || loginUserId.trim().toUpperCase(),
          });
          setShowForgotPasswordBtn(false);
        } else if (data.reset_pending) {
          setApprovedResetInfo(null);
          setShowForgotPasswordBtn(false);
        } else if (response.status === 401 && loginUserId.trim()) {
          setApprovedResetInfo(null);
          setShowForgotPasswordBtn(true);
        } else {
          setApprovedResetInfo(null);
          setShowForgotPasswordBtn(false);
        }
      }
    } catch (error) {
      setLoginError(t.backendConnectError);
    }
  };

  const handleRequestPasswordReset = async () => {
    const uid = loginUserId.trim().toUpperCase();
    if (!uid) {
      setLoginError(t.loginMissingFields);
      return;
    }
    setResetBusy(true);
    setResetError('');
    setLoginError('');
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/auth/request-password-reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: uid }),
      });
      const data = await response.json();
      if (response.ok) {
        const nextFlow = {
          stage: 'waiting',
          requestId: data.request_id,
          clientSecret: data.client_secret,
          userId: data.user_id,
          userName: data.user_name || data.user_id,
          resetToken: null,
        };
        setResetFlow(nextFlow);
        sessionStorage.setItem('corpai_pending_reset', JSON.stringify(nextFlow));
        setShowForgotPasswordBtn(false);
      } else {
        setLoginError(data.detail || 'Không thể gửi yêu cầu đặt lại mật khẩu.');
      }
    } catch {
      setLoginError(t.backendConnectError);
    } finally {
      setResetBusy(false);
    }
  };

  const cancelPasswordResetFlow = () => {
    setResetFlow(null);
    setResetNewPassword('');
    setResetConfirmPassword('');
    setResetError('');
    sessionStorage.removeItem('corpai_pending_reset');
  };

  const handleCompletePasswordReset = async (e) => {
    e.preventDefault();
    setResetError('');
    const newPw = resetNewPassword.trim();
    if (!newPw) {
      setResetError('Vui lòng nhập mật khẩu mới.');
      return;
    }
    if (newPw !== resetConfirmPassword.trim()) {
      setResetError('Mật khẩu nhập lại không khớp.');
      return;
    }
    if (!resetFlow?.requestId || !resetFlow?.resetToken) {
      setResetError('Phiên đặt lại mật khẩu không hợp lệ.');
      return;
    }
    setResetBusy(true);
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/auth/complete-password-reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request_id: resetFlow.requestId,
          reset_token: resetFlow.resetToken,
          new_password: newPw,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setUserInfo(data.user);
        setCurrentRole(data.user.role);
        setIsLoggedIn(true);
        localStorage.setItem('corpai_user', JSON.stringify(data.user));
        setLoginPassword('');
        setLoginError('');
        setShowForgotPasswordBtn(false);
        cancelPasswordResetFlow();
      } else {
        setResetError(data.detail || 'Không thể đổi mật khẩu.');
      }
    } catch {
      setResetError(t.backendConnectError);
    } finally {
      setResetBusy(false);
    }
  };

  const fetchPasswordResets = async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/admin/password-resets`);
      if (response.ok) {
        const data = await response.json();
        setPasswordResetRequests(Array.isArray(data.requests) ? data.requests : []);
      }
    } catch (error) {
      console.error('Lỗi tải yêu cầu đặt lại mật khẩu:', error);
    }
  };

  const handlePasswordResetDecision = async (requestId, decision) => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/admin/password-resets/${requestId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      if (response.ok) {
        fetchPasswordResets();
      } else {
        const data = await response.json();
        alert(data.detail || 'Không thể xử lý yêu cầu.');
      }
    } catch {
      alert(t.backendConnectError);
    }
  };

  const handleLogout = () => {
    apiFetch(`${API_BASE_URL}/api/logout`, { method: 'POST' })
      .catch(error => console.error('Unable to close server session:', error));
    localStorage.removeItem('corpai_user');
    setIsLoggedIn(false);
    setUserInfo(null);
    clearPrivateAppData();
    setView('chat');
  };

  // FETCH DỮ LIỆU TỪ BACKEND
  const fetchUserList = async () => {
    if (currentRole !== 'admin') return;
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/admin/users`);
      if (response.ok) {
        const data = await response.json();
        setUserList(data.users || []);
      }
    } catch (error) {
      console.error("Lỗi lấy danh sách User:", error);
    }
  };

  const fetchDocuments = async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/documents`);
      if (response.ok) {
        const data = await response.json();
        setDocuments(data.documents || []);
        if (data.storage_info) {
          setStorageInfo(data.storage_info);
        }
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách tài liệu:", error);
    }
  };

  const fetchContacts = async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/contacts`);
      if (response.ok) {
        const data = await response.json();
        setContacts(data.contacts || []);
      }
    } catch (error) {
      console.error("Lỗi lấy danh bạ email:", error);
    }
  };

  const fetchMeetings = async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/meetings`);
      if (response.ok) {
        const data = await response.json();
        setMeetings(data.meetings || []);
      }
    } catch (error) {
      console.error("Lỗi lấy danh sách cuộc họp:", error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/tasks`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data.tasks || []);
      }
    } catch (error) {
      console.error("Lỗi lấy danh sách task:", error);
    }
  };

  const fetchNotifications = async () => {
    if (!userInfo?.user_id) return;
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/notifications`);
      if (!response.ok) throw new Error(`Notification request failed (${response.status})`);
      const data = await response.json();
      const incomingNotifications = data.notifications || [];
      const previouslySeenIds = seenNotificationIds.current;
      if (previouslySeenIds) {
        const incomingById = new Map(incomingNotifications.map(item => [item.id, item]));
        const newlyReceived = incomingNotifications.filter(
          item => item.id && !item.is_read && !previouslySeenIds.has(item.id)
        );
        setToastNotifications(previous => {
          const activeToasts = previous.filter(
            item => incomingById.has(item.id) && !incomingById.get(item.id).is_read
          );
          const activeToastIds = new Set(activeToasts.map(item => item.id));
          const newToasts = newlyReceived.filter(item => !activeToastIds.has(item.id));
          return [...activeToasts, ...newToasts].slice(-3);
        });
      }
      seenNotificationIds.current = new Set(incomingNotifications.map(item => item.id));
      setNotifications(incomingNotifications);
      setNotificationError('');
    } catch (error) {
      console.error('Unable to fetch notifications:', error);
      setNotificationError(t.notificationsLoadError);
    }
  };

  const markNotificationRead = async (notificationId = null, notificationType = null) => {
    if (!userInfo?.user_id) return;
    const response = await apiFetch(`${API_BASE_URL}/api/notifications/read`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notification_id: notificationId,
        notification_type: notificationType
      })
    });
    if (response.status === 404 && notificationId) {
      await fetchNotifications();
      return false;
    }
    if (!response.ok) throw new Error(`Unable to update notifications (${response.status})`);
    setNotifications(prev => prev.map(item => (
      (notificationId && item.id !== notificationId)
      || (notificationType && item.type !== notificationType)
        ? item
        : { ...item, is_read: true }
    )));
    setNotificationError('');
    return true;
  };

  useEffect(() => {
    seenNotificationIds.current = null;
    setToastNotifications([]);
  }, [userInfo?.user_id]);

  useEffect(() => {
    if (!isLoggedIn || !userInfo?.user_id) {
      setNotifications([]);
      return undefined;
    }

    fetchNotifications();
    const intervalId = window.setInterval(fetchNotifications, 10000);
    return () => window.clearInterval(intervalId);
  }, [isLoggedIn, userInfo?.user_id, currentRole, lang]);

  const unreadNotificationCount = notifications.filter(item => !item.is_read).length;
  const unreadCountFor = type => notifications.filter(item => item.type === type && !item.is_read).length;

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      try {
        if (!await markNotificationRead(notification.id)) return;
      } catch (error) {
        console.error('Unable to mark notification as read:', error);
        setNotificationError(t.notificationsUpdateError);
        setIsNotificationSidebarOpen(true);
        return;
      }
    }
    setIsNotificationSidebarOpen(false);
    if (notification.target_view === 'contacts') {
      setView(currentRole === 'admin' ? 'users' : 'chat');
      return;
    }
    setView(notification.target_view || 'chat');
  };

  const handleDeleteNotification = async (notificationId) => {
    try {
      const response = await apiFetch(
        `${API_BASE_URL}/api/notifications/${encodeURIComponent(notificationId)}`,
        { method: 'DELETE' }
      );
      if (response.status === 404) {
        await fetchNotifications();
        return;
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || `Notification delete failed (${response.status})`);
      }
      setNotifications(prev => prev.filter(item => item.id !== notificationId));
      setNotificationError('');
    } catch (error) {
      console.error('Unable to delete notification:', error);
      setNotificationError(t.notificationDeleteError);
    }
  };

  const getNotificationIcon = (type) => {
    if (type === 'meeting') return <CalendarIcon className="w-4 h-4" />;
    if (type === 'task') return <CheckSquare className="w-4 h-4" />;
    if (type === 'employee') return <User className="w-4 h-4" />;
    return <Database className="w-4 h-4" />;
  };

  const getNotificationTypeLabel = (type) => {
    const labels = {
      vi: { document: 'Tài liệu', meeting: 'Lịch họp', task: 'Công việc', employee: 'Nhân viên' },
      en: { document: 'Document', meeting: 'Meeting', task: 'Task', employee: 'Employee' },
      de: { document: 'Dokument', meeting: 'Besprechung', task: 'Aufgabe', employee: 'Mitarbeiter' }
    };
    return (labels[lang] || labels.vi)[type] || t.updateLabel;
  };

  const formatNotificationTime = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const locale = lang === 'vi' ? 'vi-VN' : lang === 'de' ? 'de-DE' : 'en-US';
    return date.toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
  };

  useEffect(() => {
    setDocAccessFilter('all_allowed');
  }, [currentRole]);

  useEffect(() => {
    if (isLoggedIn) {
      if (view === 'database') fetchDocuments();
      if (view === 'users') {
        fetchUserList();
        fetchPasswordResets();
      }
      if (view === 'meetings') {
        fetchMeetings();
        fetchContacts();
      }
      if (view === 'tasks') fetchTasks();
    }
  }, [view, currentRole, isLoggedIn]);

  useEffect(() => {
    if (isLoggedIn || !resetFlow || resetFlow.stage !== 'waiting') return undefined;

    let cancelled = false;
    const pollStatus = async () => {
      try {
        const params = new URLSearchParams({ secret: resetFlow.clientSecret || '' });
        const response = await apiFetch(
          `${API_BASE_URL}/api/auth/password-reset-status/${encodeURIComponent(resetFlow.requestId)}?${params.toString()}`
        );
        if (!response.ok || cancelled) return;
        const data = await response.json();
        if (cancelled) return;
        if (data.status === 'approved' && data.reset_token) {
          const updated = {
            ...resetFlow,
            stage: 'approved',
            resetToken: data.reset_token,
          };
          setResetFlow(updated);
          sessionStorage.setItem('corpai_pending_reset', JSON.stringify(updated));
        } else if (data.status === 'rejected' || data.status === 'cancelled') {
          const updated = {
            ...resetFlow,
            stage: 'rejected',
            resetToken: null,
          };
          setResetFlow(updated);
          sessionStorage.setItem('corpai_pending_reset', JSON.stringify(updated));
        }
      } catch {
        // Ignore transient network errors while polling
      }
    };

    pollStatus();
    const timerId = window.setInterval(pollStatus, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timerId);
    };
  }, [isLoggedIn, resetFlow]);

  useEffect(() => {
    if (!isLoggedIn || currentRole !== 'admin' || view !== 'users') return undefined;
    const timerId = window.setInterval(fetchPasswordResets, 5000);
    return () => window.clearInterval(timerId);
  }, [isLoggedIn, currentRole, view]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;

    const refreshVisibleData = () => {
      if (view === 'database') fetchDocuments();
      if (view === 'users') fetchUserList();
      if (view === 'meetings') {
        fetchMeetings();
        fetchContacts();
      }
      if (view === 'tasks') fetchTasks();
    };

    const intervalId = window.setInterval(refreshVisibleData, 20000);
    return () => window.clearInterval(intervalId);
  }, [view, currentRole, isLoggedIn]);

  // HÀM XÓA / GỠ TÀI LIỆU KHỎI HỆ THỐNG
  const handleDeleteDoc = async (fileName) => {
    if (currentRole !== 'admin') {
      alert(t.alertAdminOnlyDeleteDoc);
      return;
    }

    if (!window.confirm(t.confirmDeleteDoc.replace('{file}', fileName))) {
      return;
    }

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/documents/${fileName}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        alert(`✓ ${data.message}`);
        fetchDocuments();
        fetchNotifications();
      } else {
        alert(`x ${t.alertErrorPrefix}${data.detail}`);
      }
    } catch (error) {
      alert(`x ${t.backendConnectError}`);
    }
  };

  // HÀM QUẢN LÝ USER
  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!selectedUser.user_id || !selectedUser.name) {
      alert(t.alertUserValidation);
      return;
    }

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/admin/manage-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: selectedUser.user_id,
          name: selectedUser.name,
          email: selectedUser.email || '',
          position: selectedUser.position || '',
          role: selectedUser.role,
          password: selectedUser.password,
          is_active: selectedUser.is_active
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert(`✓ ${data.message}`);
        setSelectedUser({ user_id: '', name: '', email: '', position: '', role: 'hr', password: '', is_active: true });
        setIsEditingUser(false);
        fetchUserList();
        fetchContacts();
        fetchNotifications();
      } else {
        alert(`x ${t.alertErrorPrefix}${data.detail}`);
      }
    } catch (error) {
      alert(`x ${t.backendConnectError}`);
    }
  };

  const handleToggleUserStatus = async (user) => {
    if (user.user_id === 'ADMIN01') {
      alert(t.alertCannotDeactivateAdmin);
      return;
    }

    const newStatus = !user.is_active;
    const statusText = newStatus ? t.actionReactivate : t.actionDeactivate;

    if (!window.confirm(
      t.confirmToggleUserStatus
        .replace('{action}', statusText)
        .replace('{id}', user.user_id)
        .replace('{name}', user.name)
    )) return;

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/admin/manage-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.user_id,
          name: user.name,
          email: user.email || '',
          position: user.position || '',
          role: user.role,
          is_active: newStatus
        })
      });

      if (response.ok) {
        fetchUserList();
        fetchContacts();
        fetchNotifications();
      } else {
        alert(`x ${t.alertStatusUpdateError}`);
      }
    } catch (error) {
      alert(t.backendConnectError);
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.user_id === 'ADMIN01' || user.user_id === userInfo?.user_id) {
      alert(t.alertCannotDeleteAdmin);
      return;
    }

    if (!window.confirm(
      t.confirmDeleteUser
        .replace('{id}', user.user_id)
        .replace('{name}', user.name)
    )) return;

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/admin/users/${encodeURIComponent(user.user_id)}`, {
        method: 'DELETE'
      });
      const data = await response.json();

      if (response.ok) {
        alert(`✓ ${data.message}`);
        if (isEditingUser && selectedUser.user_id === user.user_id) {
          setIsEditingUser(false);
          setSelectedUser({ user_id: '', name: '', email: '', position: '', role: 'hr', password: '', is_active: true });
        }
        fetchUserList();
        fetchContacts();
        fetchNotifications();
      } else {
        alert(`x ${t.alertErrorPrefix}${data.detail}`);
      }
    } catch (error) {
      alert(`x ${t.backendConnectError}`);
    }
  };

  // HÀM METADATA TÀI LIỆU
  const handleStageDocChange = (fileName, currentTag, currentAccess, currentAllowDownload, field, newValue) => {
    if (currentRole !== 'admin') {
      alert(t.alertAdminOnlyEdit);
      return;
    }

    setPendingDocChanges(prev => {
      const existing = prev[fileName] || { 
        tag: currentTag, 
        access: currentAccess, 
        allow_download: currentAllowDownload || 'role_based' 
      };
      return {
        ...prev,
        [fileName]: {
          ...existing,
          [field]: newValue
        }
      };
    });
  };

  const handleSaveAllDocChanges = async () => {
    const fileNames = Object.keys(pendingDocChanges);
    if (fileNames.length === 0) return;

    setIsSavingDocs(true);
    try {
      for (const fileName of fileNames) {
        const change = pendingDocChanges[fileName];
        const response = await apiFetch(`${API_BASE_URL}/api/documents/update-meta`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: fileName,
            category_tag: change.tag,
            access_role: change.access,
            allow_download: change.allow_download
          })
        });
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.detail || `Metadata update failed (${response.status})`);
        }
      }

      setPendingDocChanges({});
      alert(`✓ ${t.alertDocMetaSaved}`);
      fetchDocuments();
      fetchNotifications();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      alert(`x ${t.alertDocMetaSaveError} ${message}`);
    } finally {
      setIsSavingDocs(false);
    }
  };

  const handleDiscardDocChanges = () => {
    setPendingDocChanges({});
  };

  // LOGIC ĐỘNG CHO QUẢN LÝ LỊCH CUỘC HỌP
  const handlePrevMonth = () => {
    setCurrentCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentCalendarDate(new Date());
  };

  const getCalendarDays = () => {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const startingDayIndex = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

    const days = [];
    for (let i = 0; i < startingDayIndex; i++) {
      days.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const monthStr = (month + 1) < 10 ? `0${month + 1}` : `${month + 1}`;
      const dayStr = d < 10 ? `0${d}` : `${d}`;
      days.push({
        day: d,
        dateStr: `${year}-${monthStr}-${dayStr}`
      });
    }

    return days;
  };

  const handleOpenTrackingModal = (meeting) => {
    setSelectedMeeting(meeting);
    setSummaryInput(meeting.summary || '');
    setTrackingAttendees(meeting.attendees || []);
    setShowMeetingModal(true);
  };

  const handleToggleAttendance = (userId) => {
    setTrackingAttendees(prev => prev.map(att => {
      if (att.user_id === userId) {
        const isCurrentlyPresent = att.status === 'present';
        return {
          ...att,
          status: isCurrentlyPresent ? 'absent' : 'present',
          reason: isCurrentlyPresent ? att.reason || t.noReasonDefault : ''
        };
      }
      return att;
    }));
  };

  const handleReasonChange = (userId, newReason) => {
    setTrackingAttendees(prev => prev.map(att => {
      if (att.user_id === userId) {
        return { ...att, reason: newReason };
      }
      return att;
    }));
  };

  const handleToggleMeetingAttendee = (contact) => {
    setNewMeetingForm(prev => {
      const exists = prev.attendees?.some(attendee => attendee.user_id === contact.user_id);
      const attendees = exists
        ? prev.attendees.filter(attendee => attendee.user_id !== contact.user_id)
        : [
            ...(prev.attendees || []),
            { user_id: contact.user_id, name: contact.name, status: 'present', reason: '' }
          ];
      return { ...prev, attendees };
    });
  };

  const handleSelectAllAttendees = () => {
    setNewMeetingForm(prev => ({
      ...prev,
      attendees: visibleAttendeeContacts.map(contact => ({
        user_id: contact.user_id,
        name: contact.name,
        status: 'present',
        reason: ''
      }))
    }));
  };

  const handleClearAttendees = () => {
    setNewMeetingForm(prev => ({ ...prev, attendees: [] }));
  };

  const downloadApiPdf = async (url, fileName) => {
    const response = await apiFetch(url);
    if (!response.ok) throw new Error(t.alertExportPdfError);
    const blob = await response.blob();
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(objectUrl);
  };

  const handleExportMonthlyPdf = async () => {
    try {
      const params = new URLSearchParams({
        month: String(currentCalendarDate.getMonth() + 1),
        year: String(currentCalendarDate.getFullYear()),
        lang
      });
      await downloadApiPdf(
        `${API_BASE_URL}/api/meetings/export-month-pdf?${params}`,
        `lich-cuoc-hop-${currentCalendarDate.getFullYear()}-${String(currentCalendarDate.getMonth() + 1).padStart(2, '0')}.pdf`
      );
    } catch (error) {
      alert(error.message);
    }
  };

  const handleExportMeetingPdf = async (meetingId) => {
    try {
      await downloadApiPdf(
        `${API_BASE_URL}/api/meetings/${meetingId}/export-pdf`,
        `Bien_Ban_Hop_${meetingId}.pdf`
      );
    } catch (error) {
      alert(error.message);
    }
  };

  const handleSaveAllTrackingData = async () => {
    if (!selectedMeeting) return;
    setIsSavingAllTracking(true);

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/meetings/manage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...selectedMeeting,
          summary: summaryInput,
          attendees: trackingAttendees
        })
      });

      const data = await response.json();
      if (response.ok) {
        alert(`✓ ${t.alertTrackingSaved}`);
        setShowMeetingModal(false);
        fetchMeetings();
        fetchNotifications();
      } else {
        alert(`x ${t.alertErrorPrefix}${data.detail}`);
      }
    } catch (error) {
      alert(t.backendConnectError);
    } finally {
      setIsSavingAllTracking(false);
    }
  };

  const handleCreateMeetingSubmit = async (e) => {
    e.preventDefault();
    if (!newMeetingForm.title.trim()) {
      alert(t.alertMeetingTitleRequired);
      return;
    }
    if (currentRole !== 'admin') {
      alert(t.alertAdminOnlyScheduleMeeting);
      return;
    }

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/meetings/manage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newMeetingForm,
          location: newMeetingForm.location.trim() || t.defaultMeetingLocation,
          lead: newMeetingForm.lead.trim() || userInfo?.name || t.unassigned,
          secretary_name: newMeetingForm.secretary_name.trim() || userInfo?.name || ''
        })
      });

      const data = await response.json();
      if (response.ok) {
        alert(`✓ ${t.alertMeetingScheduled}`);
        setShowCreateMeetingModal(false);
        const resetToday = new Date();
        const resetTodayStr = `${resetToday.getFullYear()}-${String(resetToday.getMonth() + 1).padStart(2, '0')}-${String(resetToday.getDate()).padStart(2, '0')}`;
        setNewMeetingForm({
          title: '',
          date: resetTodayStr,
          start_time: '09:00',
          end_time: '10:30',
          location: '',
          lead: '',
          secretary: 'NV001',
          secretary_name: '',
          attendees: []
        });
        fetchMeetings();
        fetchNotifications();
      } else {
        alert(`x ${t.alertErrorPrefix}${data.detail}`);
      }
    } catch (error) {
      alert(t.backendConnectError);
    }
  };

  const handleExportMeetingWord = async (meetingId) => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/meetings/${meetingId}/export-word`);
      if (!response.ok) throw new Error(t.alertExportWordError);

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Bien_Ban_Hop_${meetingId}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      alert(`x ${t.alertExportWordError}${error.message}`);
    }
  };

  // LOGIC TASK DASHBOARD
  const handleCreateTaskSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/tasks/manage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newTaskForm,
          assignee_name: newTaskForm.assignee_name.trim() || t.allStaff
        })
      });
      if (response.ok) {
        alert(`✓ ${t.alertTaskAssigned}`);
        setShowCreateTaskModal(false);
        setNewTaskForm({ title: '', description: '', department: 'it', assignee_id: 'NV002', assignee_name: '', priority: 'Trung bình', deadline: '2026-10-25' });
        fetchTasks();
        fetchNotifications();
      }
    } catch (e) {
      alert(t.backendConnectError);
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    if (currentRole === 'admin') return;
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/tasks/update-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task_id: taskId,
          status: newStatus
        })
      });
      if (response.ok) {
        fetchTasks();
      } else {
        const data = await response.json().catch(() => ({}));
        alert(`x ${data.detail || t.alertUpdateError}`);
      }
    } catch (e) {
      alert(t.alertUpdateError);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm(t.confirmDeleteTask.replace('{id}', taskId))) return;
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        fetchTasks();
      }
    } catch (e) {
      alert(t.alertDeleteTaskError);
    }
  };

  // HÀM QUẢN LÝ CONTACT EMAIL
  const handleSaveContact = async (e) => {
    e.preventDefault();
    if (!selectedContact.user_id || !selectedContact.email) {
      alert(t.alertContactValidation);
      return;
    }

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/contacts/manage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...selectedContact
        })
      });

      const data = await response.json();
      if (response.ok) {
        alert(`✓ ${data.message}`);
        setSelectedContact({ user_id: '', name: '', email: '', department: 'Kỹ thuật (IT)', position: '' });
        setIsEditingContact(false);
        fetchContacts();
      } else {
        alert(`x ${t.alertErrorPrefix}${data.detail}`);
      }
    } catch (error) {
      alert(t.backendConnectError);
    }
  };

  const handleDeleteContact = async (userId) => {
    if (!window.confirm(t.confirmDeleteContact.replace('{id}', userId))) return;

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/contacts/${userId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (response.ok) {
        alert(`✓ ${data.message}`);
        fetchContacts();
      } else {
        alert(`x ${t.alertErrorPrefix}${data.detail}`);
      }
    } catch (error) {
      alert(t.backendConnectError);
    }
  };

  // HÀM UPLOAD FILE DÙNG CẢ ACCESS_ROLE VÀ ALLOW_DOWNLOAD
  const handleConfirmUpload = async (e) => {
    e.preventDefault();
    if (!uploadFileObj) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', uploadFileObj);
    formData.append('category_tag', uploadCategoryTag);
    formData.append('access_role', uploadAccessRole);
    formData.append('allow_download', uploadAllowDownload);

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        alert(`✓ ${data.message}`);
        setShowUploadModal(false);
        setUploadFileObj(null);
        fetchDocuments();
        fetchNotifications();
      } else {
        alert(`x ${t.alertUploadError}${data.detail || t.alertUploadProcessError}`);
      }
    } catch (error) {
      alert(`x ${t.backendConnectError} ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownloadFile = async (fileName) => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/download/${fileName}`);
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || t.alertDownloadError);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      alert(`x ${error.message}`);
    }
  };

  // HÀM CHAT RAG
  const handleSendMessage = async (e, overrideText = null) => {
    e?.preventDefault();
    const rawText = typeof overrideText === 'string' ? overrideText : inputValue;
    if (!rawText.trim() || isTyping) return;

    const userMessage = rawText.trim();
    setInputValue('');
    setIsTyping(true);

    const updatedMessages = [...activeChat.messages, { role: 'user', content: userMessage }];
    updateActiveChat(updatedMessages);

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.map(msg => ({
            role: msg.role === 'model' ? 'assistant' : 'user',
            content: msg.content
          })),
          language: lang
        })
      });

      if (!response.ok) throw new Error('Lỗi máy chủ backend');

      const data = await response.json();
      updateActiveChat([...updatedMessages, { 
        role: 'model', 
        content: data.response, 
        citations: data.citations || [] 
      }]);
    } catch (error) {
      updateActiveChat([...updatedMessages, { 
        role: 'model', 
        content: t.chatConnectError
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const updateActiveChat = (newMessages) => {
    setChats(prevChats => prevChats.map(chat => {
      if (chat.id === activeChatId) {
        let title = chat.title;
        let isDefaultNewChat = chat.isDefaultNewChat;
        let isInitialSample = chat.isInitialSample;
        if (newMessages.length === 1 && (isDefaultNewChat || isInitialSample || !title)) {
          const text = newMessages[0].content || '';
          title = text.length > 28 ? `${text.substring(0, 28)}...` : text;
          isDefaultNewChat = false;
          isInitialSample = false;
        }
        return { ...chat, messages: newMessages, title, isDefaultNewChat, isInitialSample };
      }
      return chat;
    }));
  };

  const handleCreateNewChat = () => {
    const newChat = { id: `chat-${Date.now()}`, title: '', isDefaultNewChat: true, messages: [] };
    setChats([newChat, ...chats]);
    setActiveChatId(newChat.id);
    setView('chat');
  };

  const accessibleDocuments = documents.filter(doc => {
    const activeAccess = pendingDocChanges[doc.name]?.access || doc.access || 'all';
    return currentRole === 'admin' || activeAccess === 'all' || activeAccess === currentRole;
  });

  const availableDocFormats = Array.from(
    new Set([
      'PDF', 'Word', 'Excel', 'PowerPoint', 'Text',
      ...accessibleDocuments.map(doc => normalizeFileFormat(doc))
    ])
  );

  const availableDocTags = Array.from(
    new Set([
      ...CATEGORY_TAGS,
      ...accessibleDocuments.map(doc => pendingDocChanges[doc.name]?.tag || doc.tag || 'Nội bộ').filter(Boolean)
    ])
  );

  const visibleDocuments = accessibleDocuments
    .filter(doc => {
      const activeAccess = pendingDocChanges[doc.name]?.access || doc.access || 'all';
      const activeTag = pendingDocChanges[doc.name]?.tag || doc.tag || 'Nội bộ';
      const docFormat = normalizeFileFormat(doc);

      const matchesFormat = docFormatFilter === 'all' || docFormat === docFormatFilter;
      const matchesTag = docTagFilter === 'all' || activeTag === docTagFilter;
      const matchesAccess = docAccessFilter === 'all_allowed' || activeAccess === docAccessFilter;
      const matchesSearch = matchesWindowsFileSearch({ ...doc, tag: activeTag }, searchQuery);

      return matchesFormat && matchesTag && matchesAccess && matchesSearch;
    })
    .sort((a, b) => {
      if (!searchQuery.trim()) return 0;
      return scoreWindowsSearchMatch(b, searchQuery) - scoreWindowsSearchMatch(a, searchQuery);
    });

  const hasActiveDocFilters = Boolean(
    searchQuery.trim() ||
    docFormatFilter !== 'all' ||
    docTagFilter !== 'all' ||
    docAccessFilter !== 'all_allowed'
  );

  const handleResetDocFilters = () => {
    setSearchQuery('');
    setDocFormatFilter('all');
    setDocTagFilter('all');
    setDocAccessFilter('all_allowed');
  };

  // MÀN HÌNH ĐĂNG NHẬP
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen w-full bg-[#F5F6F7] flex items-center justify-center p-4 font-sans">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-lg overflow-hidden border border-slate-200">
          <div className="bg-[#1456F0] p-6 sm:p-8 text-center text-white relative">
            <div className="absolute top-4 right-4 flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleDarkMode}
                className="text-xs bg-white/15 hover:bg-white/25 text-white p-1.5 rounded-lg transition-colors cursor-pointer"
                title={darkMode ? t.switchToLight : t.switchToDark}
              >
                {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-200" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <button 
                type="button"
                onClick={toggleLanguage} 
                className="inline-flex items-center gap-1 text-xs bg-white/15 hover:bg-white/25 text-white font-semibold py-1.5 px-2.5 rounded-lg transition-colors uppercase cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{lang}</span>
              </button>
            </div>

            {branding.logoUrl ? (
              <div className="w-14 h-14 rounded-full overflow-hidden bg-white logo-surface-white mx-auto mb-3 ring-2 ring-white/25">
                <img src={branding.logoUrl} alt="Logo" style={getLogoImageStyle()} className="w-full h-full object-cover object-center block" />
              </div>
            ) : (
              <Bot className="w-9 h-9 text-white mx-auto mb-3" />
            )}
            <h1 className="text-xl font-bold tracking-tight">{branding.companyName || t.appTitle}</h1>
            <p className="text-blue-100 text-xs mt-1">{t.subTitle}</p>
          </div>

          {resetFlow?.stage === 'waiting' ? (
            <div className="p-6 sm:p-8 space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-amber-600 mx-auto flex items-center justify-center">
                <Clock className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800">Đang chờ Admin phê duyệt</h2>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Yêu cầu đặt lại mật khẩu cho <span className="font-mono font-semibold text-slate-700">{resetFlow.userId}</span> ({resetFlow.userName}) đã được gửi tới Quản trị viên. Màn hình này sẽ tự động chuyển sang bước đổi mật khẩu khi Admin bấm <strong>Đồng ý</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={cancelPasswordResetFlow}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
              >
                Quay lại đăng nhập
              </button>
            </div>
          ) : resetFlow?.stage === 'approved' ? (
            <form onSubmit={handleCompletePasswordReset} className="p-6 sm:p-8 space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs p-3 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Admin đã đồng ý! Hãy đặt mật khẩu mới cho <strong className="font-mono">{resetFlow.userId}</strong>.</span>
              </div>

              {resetError && (
                <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{resetError}</span>
                </div>
              )}

              <div>
                <label htmlFor="reset-new-password" className="block text-xs font-medium text-slate-700 mb-1.5">Mật khẩu mới</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-new-password"
                    type="password"
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    placeholder="Nhập mật khẩu mới"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 focus:border-[#1456F0] transition-colors"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="block text-xs font-medium text-slate-700 mb-1.5">Nhập lại mật khẩu mới</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-confirm-password"
                    type="password"
                    value={resetConfirmPassword}
                    onChange={(e) => setResetConfirmPassword(e.target.value)}
                    placeholder="Xác nhận mật khẩu mới"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 focus:border-[#1456F0] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={resetBusy}
                className="w-full bg-[#1456F0] hover:bg-[#0F46C8] disabled:opacity-60 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{resetBusy ? 'Đang cập nhật...' : 'Đổi mật khẩu & đăng nhập'}</span>
              </button>

              <button
                type="button"
                onClick={cancelPasswordResetFlow}
                className="w-full py-2 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Hủy
              </button>
            </form>
          ) : resetFlow?.stage === 'rejected' ? (
            <div className="p-6 sm:p-8 space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 text-rose-600 mx-auto flex items-center justify-center">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800">Yêu cầu đã bị từ chối</h2>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Admin chưa đồng ý đặt lại mật khẩu cho <span className="font-mono font-semibold text-slate-700">{resetFlow.userId}</span>. Vui lòng liên hệ trực tiếp Quản trị viên.
                </p>
              </div>
              <button
                type="button"
                onClick={cancelPasswordResetFlow}
                className="w-full bg-[#1456F0] hover:bg-[#0F46C8] text-white font-semibold py-2.5 px-4 rounded-xl transition-colors text-sm cursor-pointer"
              >
                Quay lại đăng nhập
              </button>
            </div>
          ) : (
          <form onSubmit={handleLoginSubmit} className="p-6 sm:p-8 space-y-4">
            {loginError && (
              <div className="space-y-2">
                <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{loginError}</span>
                </div>
                {approvedResetInfo ? (
                  <button
                    type="button"
                    onClick={() => {
                      setResetFlow(approvedResetInfo);
                      sessionStorage.setItem('corpai_pending_reset', JSON.stringify(approvedResetInfo));
                      setApprovedResetInfo(null);
                      setLoginError('');
                    }}
                    className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>Đổi mật khẩu</span>
                  </button>
                ) : showForgotPasswordBtn && (
                  <button
                    type="button"
                    disabled={resetBusy}
                    onClick={handleRequestPasswordReset}
                    className="w-full py-2 px-3 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {resetBusy ? 'Đang gửi yêu cầu...' : 'Quên mật khẩu? Gửi yêu cầu để Admin phê duyệt'}
                  </button>
                )}
              </div>
            )}

            <div>
              <label htmlFor="login-userid" className="block text-xs font-medium text-slate-700 mb-1.5">{t.userIdLabel}</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-userid"
                  type="text"
                  value={loginUserId}
                  onChange={(e) => setLoginUserId(e.target.value)}
                  placeholder={t.loginUserIdPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 focus:border-[#1456F0] transition-colors font-mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-slate-700 mb-1.5">{t.passwordLabel}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder={t.loginPasswordPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 focus:border-[#1456F0] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#1456F0] hover:bg-[#0F46C8] text-white font-semibold py-2.5 px-4 rounded-xl transition-colors text-sm mt-2 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t.loginBtn}</span>
            </button>

            <div className="text-center text-xs text-slate-500 pt-2 flex items-center justify-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.ssoFooter}</span>
            </div>
          </form>
          )}
        </div>
      </div>
    );
  }

  // GIAO DIỆN CHÍNH
  const renderSidebar = () => (
    <div
      className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] text-slate-300 transform transition-transform duration-300 ease-in-out flex flex-col shadow-2xl md:shadow-none border-r border-white/10 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}
      style={{ backgroundColor: branding.leftSidebarColor }}
    >
      <div className="h-14 px-4 border-b border-white/10 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 text-white font-semibold text-base">
          {branding.logoUrl ? (
            <div className="w-9 h-9 shrink-0 rounded-full overflow-hidden bg-white logo-surface-white ring-2 ring-white/15">
              <img src={branding.logoUrl} alt={branding.companyName || t.appTitle} style={getLogoImageStyle()} className="w-full h-full object-cover object-center block" />
            </div>
          ) : (
            <div className="w-9 h-9 shrink-0 rounded-lg bg-[#1456F0] flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
          )}
          <span className="truncate">{branding.companyName || t.appTitle}</span>
        </div>
        <button type="button" onClick={() => setSidebarOpen(false)} className="md:hidden p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer" aria-label={t.closeMenu}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-3.5 space-y-2 overflow-y-auto">
        <button
          type="button"
          onClick={() => { handleCreateNewChat(); setSidebarOpen(false); }}
          className="w-full flex items-center justify-center gap-2 bg-[#1456F0] hover:bg-[#0F46C8] text-white py-2.5 px-4 rounded-xl border border-[#3370FF]/40 transition-colors text-sm font-semibold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> {t.newChat}
        </button>

        <div className="pt-1 space-y-1.5">
          <button type="button" onClick={() => navigateToView('database')} className={getSidebarNavBtnClass(view === 'database')}>
            <span className="flex items-center gap-3 min-w-0">
              <Database className={`w-4 h-4 shrink-0 ${view === 'database' ? 'text-white' : 'text-slate-300/80'}`} />
              <span className="truncate">{t.database}</span>
            </span>
            {unreadCountFor('document') > 0 && (
              <span className="text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md bg-rose-500/90 text-white leading-none shrink-0">
                {unreadCountFor('document') > 99 ? '99+' : unreadCountFor('document')}
              </span>
            )}
          </button>

          <button type="button" onClick={() => navigateToView('tasks')} className={getSidebarNavBtnClass(view === 'tasks')}>
            <span className="flex items-center gap-3 min-w-0">
              <CheckSquare className={`w-4 h-4 shrink-0 ${view === 'tasks' ? 'text-white' : 'text-slate-300/80'}`} />
              <span className="truncate">{t.tasks}</span>
            </span>
            {unreadCountFor('task') > 0 && (
              <span className="text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md bg-rose-500/90 text-white leading-none shrink-0">
                {unreadCountFor('task') > 99 ? '99+' : unreadCountFor('task')}
              </span>
            )}
          </button>

          <button type="button" onClick={() => navigateToView('meetings')} className={getSidebarNavBtnClass(view === 'meetings')}>
            <span className="flex items-center gap-3 min-w-0">
              <CalendarIcon className={`w-4 h-4 shrink-0 ${view === 'meetings' ? 'text-white' : 'text-slate-300/80'}`} />
              <span className="truncate">{t.meetings}</span>
            </span>
            {unreadCountFor('meeting') > 0 && (
              <span className="text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md bg-[#3370FF] text-white leading-none shrink-0">
                {unreadCountFor('meeting') > 99 ? '99+' : unreadCountFor('meeting')}
              </span>
            )}
          </button>

          {currentRole === 'admin' && (
            <>
              <div className="pt-2 pb-1 px-1 text-xs font-medium text-slate-400">{t.adminSection}</div>
              <button type="button" onClick={() => navigateToView('users')} className={getSidebarNavBtnClass(view === 'users')}>
                <span className="flex items-center gap-3 min-w-0">
                  <Users className={`w-4 h-4 shrink-0 ${view === 'users' ? 'text-white' : 'text-slate-300/80'}`} />
                  <span className="truncate">{t.userMgmt}</span>
                </span>
                {unreadCountFor('employee') > 0 && (
                  <span className="text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md bg-rose-500/90 text-white leading-none shrink-0">
                    {unreadCountFor('employee') > 99 ? '99+' : unreadCountFor('employee')}
                  </span>
                )}
              </button>
              <button type="button" onClick={() => navigateToView('branding')} className={getSidebarNavBtnClass(view === 'branding')}>
                <span className="flex items-center gap-3 min-w-0">
                  <Settings className={`w-4 h-4 shrink-0 ${view === 'branding' ? 'text-white' : 'text-slate-300/80'}`} />
                  <span className="truncate">{t.brandingSettings}</span>
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3.5 pb-3 pt-1">
        <div className="text-xs font-medium text-slate-400 mb-2 px-1">{t.chatHistory}</div>
        <div className="space-y-1.5">
          {chats.map(chat => (
            <button
              key={chat.id}
              type="button"
              onClick={() => { setActiveChatId(chat.id); setView('chat'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-2.5 py-2 px-3 rounded-xl border text-sm truncate transition-colors text-left cursor-pointer ${
                activeChatId === chat.id && view === 'chat'
                  ? 'bg-[#1456F0]/25 border-[#3370FF]/60 text-white shadow-sm'
                  : 'bg-white/[0.04] hover:bg-white/[0.1] border-white/[0.07] hover:border-white/[0.14] text-slate-300 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0 opacity-80" />
              <span className="truncate">{getChatDisplayTitle(chat)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-3.5 border-t border-white/10 bg-black/20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 shrink-0 rounded-lg bg-[#1456F0] text-white flex items-center justify-center font-semibold text-xs font-mono">
              {(userInfo?.user_id || 'ID').slice(0, 2)}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-white truncate max-w-[118px]">{userInfo?.name}</span>
              <span className="text-[11px] text-slate-300/80 font-mono">{userInfo?.user_id} · {currentRole.toUpperCase()}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2 text-slate-300 hover:text-amber-300 bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 rounded-lg transition-colors cursor-pointer"
              title={darkMode ? t.switchToLight : t.switchToDark}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 text-slate-300 hover:text-rose-400 bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 rounded-lg transition-colors cursor-pointer"
              title={t.logout}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const quickPrompts = t.quickPrompts || TRANSLATIONS.vi.quickPrompts;

  const renderChatArea = () => (
    <div className="flex-1 flex flex-col h-full bg-transparent">
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-5 gap-2 z-10 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button type="button" onClick={() => setSidebarOpen(true)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 shrink-0 cursor-pointer" aria-label={t.openMenu}>
            <Menu className="w-5 h-5" />
          </button>
          <h2 className="font-semibold text-slate-800 truncate text-sm sm:text-base">{getChatDisplayTitle(activeChat)}</h2>
          
          <span className="hidden sm:inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-600 shrink-0">
            <Lock className="w-3 h-3 text-slate-500" />
            <span>{t.airGapped}</span>
          </span>
        </div>
        
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {renderThemeToggleButton()}
          <button type="button" onClick={toggleLanguage} className="flex items-center gap-1 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-2.5 rounded-lg transition-colors border border-slate-200 font-medium cursor-pointer uppercase">
            <Globe className="w-4 h-4" /> <span>{lang}</span>
          </button>

          {currentRole === 'admin' && (
            <button 
              type="button"
              onClick={() => setShowUploadModal(true)} 
              className="flex items-center gap-1.5 text-xs sm:text-sm bg-[#1456F0] hover:bg-[#0F46C8] text-white p-2 sm:py-1.5 sm:px-3 rounded-lg font-medium transition-colors cursor-pointer"
              title={t.uploadBtn}
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">{t.uploadBtn}</span>
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
        {activeChat.messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="w-full max-w-2xl bg-white/90 border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#1456F0] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-800">
                    {`${t.chatGreetingPrefix}, ${userInfo?.name || t.chatGreetingFallback}`}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500">
                    {t.chatWelcomeSubtitle}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {quickPrompts.map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(null, promptText)}
                    className="text-left px-3.5 py-3 rounded-xl bg-slate-50 hover:bg-lark-50 border border-slate-200 hover:border-[#3370FF]/50 text-xs sm:text-sm font-medium text-slate-700 transition-colors cursor-pointer"
                  >
                    {promptText}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-3">
            {activeChat.messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={idx}
                  className={`flex gap-3 p-3.5 sm:p-4 rounded-xl border transition-colors ${
                    isUser
                      ? 'bg-lark-50 border-[#B9D0FB]/70'
                      : 'bg-white/95 border-slate-200'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-semibold ${
                      isUser
                        ? 'bg-[#1456F0] text-white font-mono'
                        : 'bg-slate-800 text-white'
                    }`}
                  >
                    {isUser ? (userInfo?.user_id || 'U').slice(0, 2) : <Bot className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-slate-800">
                        {isUser ? (userInfo?.name || t.youLabel) : (branding.companyName || 'CorpAI')}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {isUser ? currentRole.toUpperCase() : t.aiAssistantLabel}
                      </span>
                    </div>
                    <div className="text-sm sm:text-[15px] leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
                      {msg.content}
                    </div>
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center gap-2 flex-wrap">
                        {Array.from(msg.citations.reduce((groups, cite) => {
                          const group = groups.get(cite.file);
                          if (group) {
                            group.pages.add(cite.page);
                          } else {
                            groups.set(cite.file, { ...cite, pages: new Set([cite.page]) });
                          }
                          return groups;
                        }, new Map()).values()).map((cite) => {
                          const canDownloadInChat = currentRole === 'admin' || cite.allow_download === 'all' || (cite.allow_download === 'role_based' && (cite.access === 'all' || cite.access === currentRole));
                          const pages = Array.from(cite.pages).sort((a, b) => Number(a) - Number(b));

                          return (
                            <div key={cite.file} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-600">
                              <FileText className="w-3.5 h-3.5 text-[#1456F0]" />
                              <span className="font-mono font-medium text-slate-700">{cite.file}</span>
                              <span className="text-slate-400 tabular-nums">{t.page} {pages.join(', ')}</span>
                              
                              {canDownloadInChat ? (
                                <button 
                                  type="button"
                                  onClick={() => handleDownloadFile(cite.file)} 
                                  className="flex items-center gap-1 text-[11px] font-semibold text-[#1456F0] hover:underline ml-1 cursor-pointer"
                                  title={t.download}
                                >
                                  <Download className="w-3 h-3" /> {t.download}
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-400 flex items-center gap-0.5 ml-1">
                                  <Lock className="w-3 h-3" /> {t.viewOnly}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {isTyping && (
              <div className="flex gap-3 p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-white/95" role="status" aria-live="polite">
                <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-800 mb-0.5">{branding.companyName || 'CorpAI'}</div>
                  <div className="text-sm text-slate-500">{t.thinking}</div>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="shrink-0 px-3 py-3 sm:px-6 sm:py-3.5 bg-white border-t border-slate-200">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto relative flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2 focus-within:ring-2 focus-within:ring-[#1456F0]/20 focus-within:border-[#1456F0] transition-colors">
          <textarea
            aria-label={t.placeholder}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } }}
            placeholder={t.placeholder}
            className="flex-1 max-h-32 min-h-[42px] bg-transparent border-none focus:outline-none resize-none py-2 px-2 text-sm text-slate-800 placeholder:text-slate-400"
            rows={1}
          />
          <button type="submit" aria-label={t.sendMessage} disabled={!inputValue.trim() || isTyping} className={`p-2.5 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${inputValue.trim() && !isTyping ? 'bg-[#1456F0] text-white hover:bg-[#0F46C8]' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="text-center text-[11px] text-slate-500 mt-2 flex items-center justify-center gap-1.5">
          <Lock className="w-3 h-3 text-slate-400 shrink-0" />
          <span>{t.securityFooter}</span>
        </div>
      </div>
    </div>
  );

  const renderDatabaseView = () => {
    const readyCount = visibleDocuments.filter(d => d.indexed ?? d.status === 'Ready').length;
    const readyPct = visibleDocuments.length > 0 ? Math.round((readyCount / visibleDocuments.length) * 100) : 0;

    return (
    <div className="flex-1 flex flex-col h-full bg-[#F5F6F7] overflow-hidden relative">
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-6 gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button type="button" onClick={() => setSidebarOpen(true)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 shrink-0 cursor-pointer" aria-label={t.openMenu}><Menu className="w-5 h-5" /></button>
          <Database className="w-5 h-5 text-[#1456F0] shrink-0" />
          <h2 className="font-semibold text-slate-800 truncate text-sm sm:text-base">{t.docTableTitle}</h2>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {renderThemeToggleButton()}
          <button type="button" onClick={toggleLanguage} className="flex items-center gap-1 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-2.5 rounded-lg border border-slate-200 font-medium cursor-pointer uppercase">
            <Globe className="w-4 h-4" /> <span>{lang}</span>
          </button>
          {currentRole === 'admin' && (
            <button 
              type="button"
              onClick={() => setShowUploadModal(true)} 
              className="flex items-center gap-1.5 text-xs sm:text-sm bg-[#1456F0] hover:bg-[#0F46C8] text-white p-2 sm:py-1.5 sm:px-3 rounded-lg font-medium transition-colors cursor-pointer"
              title={t.uploadBtn}
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">{t.uploadBtn}</span>
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-auto p-3 sm:p-6 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">{t.statTotal}</div>
              <div className="text-xl font-bold text-slate-800 mt-0.5 tabular-nums">
                {visibleDocuments.length}
                {hasActiveDocFilters && (
                  <span className="text-sm font-medium text-slate-400"> / {accessibleDocuments.length}</span>
                )}{' '}
                <span className="text-xs font-normal text-slate-500">{t.docsUnit}</span>
              </div>
            </div>
            <FileText className="w-5 h-5 text-slate-400 shrink-0" />
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">{t.statIndexed}</div>
              <div className="text-xl font-bold text-emerald-600 mt-0.5 tabular-nums">{readyPct}% <span className="text-xs font-normal text-slate-500">({readyCount}/{visibleDocuments.length})</span></div>
            </div>
            <Server className="w-5 h-5 text-slate-400 shrink-0" />
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">{t.statStorage}</div>
              <div className="text-xl font-bold text-slate-800 mt-0.5 tabular-nums">
                {storageInfo.vector_db_size} <span className="text-xs font-normal text-slate-500">· {t.storageTotalPrefix} {storageInfo.total_storage_size}</span>
              </div>
            </div>
            <HardDrive className="w-5 h-5 text-slate-400 shrink-0" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-3.5 sm:p-4 border-b border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/20 focus:border-[#1456F0] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
                    title={t.resetFilters}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="shrink-0 inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600 whitespace-nowrap tabular-nums">
                {t.showingResults}: <span className="ml-1 text-[#1456F0]">{visibleDocuments.length}</span>
                <span className="mx-1 text-slate-400">/</span>
                <span>{accessibleDocuments.length}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-1">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <select
                value={docFormatFilter}
                onChange={(e) => setDocFormatFilter(e.target.value)}
                className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1456F0]/20 focus:border-[#1456F0] cursor-pointer"
              >
                <option value="all">{t.filterFormatAll}</option>
                {availableDocFormats.map(fmt => (
                  <option key={fmt} value={fmt}>{fmt}</option>
                ))}
              </select>

              <select
                value={docTagFilter}
                onChange={(e) => setDocTagFilter(e.target.value)}
                className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1456F0]/20 focus:border-[#1456F0] cursor-pointer"
              >
                <option value="all">{t.filterTagAll}</option>
                {availableDocTags.map(tag => (
                  <option key={tag} value={tag}>{getCategoryTagLabel(tag)}</option>
                ))}
              </select>

              <select
                value={docAccessFilter}
                onChange={(e) => setDocAccessFilter(e.target.value)}
                className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1456F0]/20 focus:border-[#1456F0] cursor-pointer"
              >
                {currentRole === 'admin' ? (
                  <>
                    <option value="all_allowed">{t.filterAccessAll}</option>
                    <option value="all">{t.filterAccessShared}</option>
                    <option value="admin">ADMIN</option>
                    <option value="hr">HR</option>
                    <option value="it">IT</option>
                    <option value="sales">SALES</option>
                  </>
                ) : (
                  <>
                    <option value="all_allowed">{t.filterAccessAllowed}</option>
                    <option value="all">{t.filterAccessShared}</option>
                    <option value={currentRole}>{t.filterAccessMyDept} ({currentRole.toUpperCase()})</option>
                  </>
                )}
              </select>

              {hasActiveDocFilters && (
                <button
                  type="button"
                  onClick={handleResetDocFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.resetFilters}</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-semibold whitespace-nowrap">{t.colName}</th>
                  <th className="px-5 py-3 font-semibold whitespace-nowrap">{t.colType}</th>
                  <th className="px-5 py-3 font-semibold whitespace-nowrap">{t.colTag}</th>
                  <th className="px-5 py-3 font-semibold whitespace-nowrap">{t.colDate}</th>
                  <th className="px-5 py-3 font-semibold whitespace-nowrap">{t.colAccess}</th>
                  <th className="px-5 py-3 font-semibold whitespace-nowrap">{t.colDownloadPolicy}</th>
                  <th className="px-5 py-3 font-semibold whitespace-nowrap">{t.colStatus}</th>
                  <th className="px-5 py-3 font-semibold text-right whitespace-nowrap">{t.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleDocuments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center">
                      <div className="flex flex-col items-center gap-3 text-slate-500">
                        <Search className="w-8 h-8 text-slate-300" />
                        <p className="text-sm font-medium">{t.noMatchingDocs}</p>
                        {hasActiveDocFilters && (
                          <button
                            type="button"
                            onClick={handleResetDocFilters}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-lark-50 hover:bg-lark-100 text-[#1456F0] px-3.5 py-2 rounded-lg border border-[#B9D0FB] transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>{t.resetFilters}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : visibleDocuments.map((doc) => {
                  const currentStagedTag = pendingDocChanges[doc.name]?.tag || doc.tag || 'Nội bộ';
                  const currentStagedAccess = pendingDocChanges[doc.name]?.access || doc.access || 'all';
                  const currentStagedAllowDownload = pendingDocChanges[doc.name]?.allow_download || doc.allow_download || 'role_based';

                  const isDocIndexed = doc.indexed !== false;
                  const canDownloadFile = isDocIndexed && (currentRole === 'admin' || 
                    currentStagedAllowDownload === 'all' || 
                    (currentStagedAllowDownload === 'role_based' && (currentStagedAccess === 'all' || currentStagedAccess === currentRole)));

                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-slate-800">
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-[#1456F0] shrink-0" />
                          <span className="truncate max-w-xs">{doc.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap">{normalizeFileFormat(doc)}</td>
                      
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {currentRole === 'admin' && isDocIndexed ? (
                          <select
                            aria-label={`${t.colTag} ${doc.name}`}
                            value={currentStagedTag}
                            onChange={(e) => handleStageDocChange(doc.name, doc.tag, doc.access, doc.allow_download, 'tag', e.target.value)}
                            className={`text-xs font-medium px-2.5 py-1 rounded-md border focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 cursor-pointer whitespace-nowrap ${
                              pendingDocChanges[doc.name]?.tag 
                                ? 'bg-amber-50 text-amber-800 border-amber-300 font-semibold' 
                                : 'bg-lark-50 text-[#1456F0] border-[#B9D0FB]'
                            }`}
                          >
                            {CATEGORY_TAGS.map(tag => (
                              <option key={tag} value={tag}>{getCategoryTagLabel(tag)}</option>
                            ))}
                          </select>
                        ) : currentRole === 'admin' ? (
                          <span title={t.notIndexedTooltip} className="text-xs text-amber-700">{t.notIndexedLabel}</span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-lark-50 text-[#1456F0] border border-[#B9D0FB] whitespace-nowrap">
                            {getCategoryTagLabel(doc.tag || 'Nội bộ')}
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">{doc.date}</td>
                      
                      <td className="px-5 py-3.5">
                        {currentRole === 'admin' && isDocIndexed ? (
                          <select
                            aria-label={`${t.colAccess} ${doc.name}`}
                            value={currentStagedAccess}
                            onChange={(e) => handleStageDocChange(doc.name, doc.tag, doc.access, doc.allow_download, 'access', e.target.value)}
                            className={`text-xs font-semibold px-2.5 py-1 rounded-md border focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 cursor-pointer uppercase ${
                              pendingDocChanges[doc.name]?.access 
                                ? 'bg-amber-50 text-amber-800 border-amber-300' 
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <option value="all">{t.allDepts}</option>
                            <option value="hr">HR</option>
                            <option value="it">IT</option>
                            <option value="sales">Sales</option>
                            <option value="admin">Admin</option>
                          </select>
                        ) : currentRole === 'admin' ? (
                          <span title={t.notIndexedTooltip} className="text-xs text-amber-700">{t.notIndexedLabel}</span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 uppercase">
                            {doc.access === 'all' ? t.allDepts : (doc.access || t.notIndexedLabel)}
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        {currentRole === 'admin' && isDocIndexed ? (
                          <select
                            aria-label={`${t.colDownloadPolicy} ${doc.name}`}
                            value={currentStagedAllowDownload}
                            onChange={(e) => handleStageDocChange(doc.name, doc.tag, doc.access, doc.allow_download, 'allow_download', e.target.value)}
                            className={`text-xs font-medium px-2.5 py-1 rounded-md border focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 cursor-pointer ${
                              pendingDocChanges[doc.name]?.allow_download 
                                ? 'bg-amber-50 text-amber-800 border-amber-300 font-semibold' 
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <option value="role_based">{t.downloadRoleBased}</option>
                            <option value="all">{t.allStaff}</option>
                            <option value="admin_only">{t.adminOnlyShort}</option>
                          </select>
                        ) : currentRole === 'admin' ? (
                          <span title={t.notIndexedTooltip} className="text-xs text-amber-700">{t.notIndexedLabel}</span>
                        ) : (
                          <span className="text-xs font-medium text-slate-600">
                            {doc.allow_download === 'all' ? t.allDepts : doc.allow_download === 'role_based' ? t.downloadRoleBased : doc.allow_download === 'admin_only' ? t.adminOnlyShort : t.notIndexedLabel}
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-xs font-medium text-emerald-600 tabular-nums">{doc.chunks}</td>
                      
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {canDownloadFile ? (
                            <button 
                              type="button"
                              onClick={() => handleDownloadFile(doc.name)} 
                              className="p-1.5 text-slate-500 hover:text-[#1456F0] hover:bg-lark-50 rounded-lg transition-colors cursor-pointer" 
                              title={t.download}
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-400 inline mr-1" title={t.askOnlyTooltip} />
                          )}

                          {currentRole === 'admin' && (
                            <button 
                              type="button"
                              onClick={() => handleDeleteDoc(doc.name)} 
                              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer ml-1" 
                              title={t.deleteDocTooltip}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {Object.keys(pendingDocChanges).length > 0 && (
        <div role="status" className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-4 z-50">
          <div className="text-sm font-medium tabular-nums">
            <span className="text-amber-300 font-semibold">{Object.keys(pendingDocChanges).length}</span> {t.unsavedChanges}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveAllDocChanges}
              disabled={isSavingDocs}
              className="bg-[#1456F0] hover:bg-[#0F46C8] text-white font-medium px-3.5 py-1.5 rounded-lg text-sm transition-colors cursor-pointer"
            >
              {isSavingDocs ? t.saving : t.saveChanges}
            </button>

            <button
              type="button"
              onClick={handleDiscardDocChanges}
              className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
    );
  };

  const renderTasksView = () => {
    const deptFilteredTasks = tasks.filter(task => taskFilterDept === 'all' || task.department === taskFilterDept);
    const filteredTasks = deptFilteredTasks.filter(task => {
      const status = task.status === 'completed' || task.status === 'in_progress' ? task.status : 'todo';
      return taskFilterStatus === 'all' || status === taskFilterStatus;
    });
    const hasActiveTaskFilters = taskFilterDept !== 'all' || taskFilterStatus !== 'all';

    return (
      <div className="flex-1 flex flex-col h-full bg-[#F5F6F7] overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-6 gap-2 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 shrink-0 cursor-pointer" aria-label={t.openMenu}><Menu className="w-5 h-5" /></button>
            <CheckSquare className="w-5 h-5 text-[#1456F0] shrink-0" />
            <h2 className="font-semibold text-slate-800 truncate text-sm sm:text-base">{t.taskTitle}</h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {renderThemeToggleButton()}
            <button type="button" onClick={toggleLanguage} className="flex items-center gap-1 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-2.5 rounded-lg border border-slate-200 font-medium cursor-pointer uppercase">
              <Globe className="w-4 h-4" /> <span>{lang}</span>
            </button>
            {currentRole === 'admin' && (
              <button
                type="button"
                onClick={() => setShowCreateTaskModal(true)}
                className="bg-[#1456F0] hover:bg-[#0F46C8] text-white text-xs sm:text-sm font-medium p-2 sm:px-3.5 sm:py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                title={t.btnNewTask}
              >
                <Plus className="w-4 h-4" /> <span className="hidden sm:inline">{t.btnNewTask}</span>
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-3 sm:p-6 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-200">
            <div className="p-4">
              <div className="text-xs font-medium text-slate-500">{t.statTotalTasks}</div>
              <div className="text-xl font-bold text-slate-800 mt-0.5 tabular-nums">{deptFilteredTasks.length}</div>
            </div>
            <div className="p-4">
              <div className="text-xs font-medium text-slate-500">{t.statInProgress}</div>
              <div className="text-xl font-bold text-amber-600 mt-0.5 tabular-nums">{deptFilteredTasks.filter(task => task.status === 'in_progress').length}</div>
            </div>
            <div className="p-4">
              <div className="text-xs font-medium text-slate-500">{t.statCompleted}</div>
              <div className="text-xl font-bold text-emerald-600 mt-0.5 tabular-nums">{deptFilteredTasks.filter(task => task.status === 'completed').length}</div>
            </div>
            <div className="p-4">
              <div className="text-xs font-medium text-slate-500">{t.statTodo}</div>
              <div className="text-xl font-bold text-[#1456F0] mt-0.5 tabular-nums">{deptFilteredTasks.filter(task => task.status !== 'completed' && task.status !== 'in_progress').length}</div>
            </div>
          </div>

          <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium text-slate-500">{t.filterDept}</span>
              {[
                { id: 'all', label: t.allDepts },
                { id: 'it', label: 'Kỹ thuật (IT)' },
                { id: 'hr', label: 'Nhân sự (HR)' },
                { id: 'sales', label: 'Kinh doanh' }
              ].map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setTaskFilterDept(dept.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    taskFilterDept === dept.id
                      ? 'bg-[#1456F0] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {dept.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100">
              <span className="text-xs font-medium text-slate-500">{t.filterTaskStatus}</span>
              <button
                type="button"
                onClick={() => setTaskFilterStatus('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  taskFilterStatus === 'all' ? 'bg-[#1456F0] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.allDepts}
              </button>
              <button
                type="button"
                onClick={() => setTaskFilterStatus('todo')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  taskFilterStatus === 'todo' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                ⚪ {t.taskStatusTodo}
              </button>
              <button
                type="button"
                onClick={() => setTaskFilterStatus('in_progress')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  taskFilterStatus === 'in_progress' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
                }`}
              >
                🟡 {t.taskStatusInProgress}
              </button>
              <button
                type="button"
                onClick={() => setTaskFilterStatus('completed')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  taskFilterStatus === 'completed' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                }`}
              >
                🟢 {t.taskStatusCompleted}
              </button>

              {hasActiveTaskFilters && (
                <button
                  type="button"
                  onClick={() => { setTaskFilterDept('all'); setTaskFilterStatus('all'); }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-white transition-colors cursor-pointer whitespace-nowrap ml-auto"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.resetFilters}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredTasks.length === 0 ? (
              <div className="md:col-span-3 bg-white rounded-xl border border-slate-200 p-10 flex flex-col items-center justify-center gap-3 text-slate-500">
                <CheckSquare className="w-8 h-8 text-slate-300" />
                <p className="text-sm font-medium">{t.noMatchingTasks}</p>
                {hasActiveTaskFilters && (
                  <button
                    type="button"
                    onClick={() => { setTaskFilterDept('all'); setTaskFilterStatus('all'); }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-lark-50 hover:bg-lark-100 text-[#1456F0] px-3.5 py-2 rounded-lg border border-[#B9D0FB] transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{t.resetFilters}</span>
                  </button>
                )}
              </div>
            ) : filteredTasks.map(task => (
              <div key={task.id} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between hover:border-[#3370FF]/60 transition-colors">
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-mono font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{task.id}</span>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                      task.priority === 'Gấp' || task.priority === 'Urgent' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                      task.priority === 'Cao' || task.priority === 'High' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}>
                      {getPriorityLabel(task.priority)}
                    </span>
                  </div>

                  <h3 className="font-semibold text-slate-800 text-sm sm:text-base mb-1">{task.title}</h3>
                  <p className="text-xs text-slate-500 mb-3.5 line-clamp-2">{task.description}</p>

                  <div className="space-y-1.5 pt-2.5 border-t border-slate-100 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span className="text-slate-400">{t.taskTeam}</span>
                      <span className="font-medium uppercase text-[#1456F0]">{task.department}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span className="text-slate-400">{t.taskAssignee}</span>
                      <span className="font-medium">{task.assignee_name} ({task.assignee_id})</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span className="text-slate-400">{t.taskDeadline}</span>
                      <span className="font-medium text-rose-600 flex items-center gap-1 tabular-nums"><Clock className="w-3.5 h-3.5" /> {task.deadline}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  {currentRole === 'admin' ? (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-full border whitespace-nowrap ${
                        task.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : task.status === 'in_progress'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {task.status === 'completed'
                        ? `🟢 ${t.taskStatusCompleted}`
                        : task.status === 'in_progress'
                          ? `🟡 ${t.taskStatusInProgress}`
                          : `⚪ ${t.taskStatusTodo}`}
                    </span>
                  ) : (
                    <select
                      aria-label={`${t.colStatusPresent} ${task.title}`}
                      value={task.status === 'completed' || task.status === 'in_progress' ? task.status : 'todo'}
                      onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value)}
                      className={`text-xs font-semibold px-2.5 py-1.5 rounded-full border focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 cursor-pointer whitespace-nowrap ${
                        task.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : task.status === 'in_progress'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <option value="todo">⚪ {t.taskStatusTodo}</option>
                      <option value="in_progress">🟡 {t.taskStatusInProgress}</option>
                      <option value="completed">🟢 {t.taskStatusCompleted}</option>
                    </select>
                  )}

                  {currentRole === 'admin' && (
                    <button type="button" onClick={() => handleDeleteTask(task.id)} className="text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer whitespace-nowrap">
                      {t.delete}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderMeetingsView = () => {
    const calendarDays = getCalendarDays();
    const calendarLocale = lang === 'vi' ? 'vi-VN' : lang === 'de' ? 'de-DE' : 'en-US';
    const currentMonthYearStr = currentCalendarDate.toLocaleDateString(calendarLocale, { month: 'long', year: 'numeric' });

    return (
      <div className="flex-1 flex flex-col h-full bg-[#F5F6F7] overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-6 gap-2 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 shrink-0 cursor-pointer" aria-label={t.openMenu}><Menu className="w-5 h-5" /></button>
            <CalendarIcon className="w-5 h-5 text-[#1456F0] shrink-0" />
            <h2 className="font-semibold text-slate-800 truncate text-sm sm:text-base">{t.meetingTitle}</h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {renderThemeToggleButton()}
            <button type="button" onClick={toggleLanguage} className="flex items-center gap-1 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-2.5 rounded-lg border border-slate-200 font-medium cursor-pointer uppercase">
              <Globe className="w-4 h-4" /> <span>{lang}</span>
            </button>
            {currentRole === 'admin' && (
              <button
                type="button"
                onClick={() => setShowCreateMeetingModal(true)}
                className="bg-[#1456F0] hover:bg-[#0F46C8] text-white text-xs sm:text-sm font-medium p-2 sm:px-3.5 sm:py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                title={t.btnNewMeeting}
              >
                <Plus className="w-4 h-4" /> <span className="hidden sm:inline">{t.btnNewMeeting}</span>
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-3 sm:p-6 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <h3 className="text-base sm:text-lg font-bold text-slate-800 capitalize">{currentMonthYearStr}</h3>
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                  <button type="button" onClick={handlePrevMonth} className="px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white rounded-md transition-colors cursor-pointer">{t.prevMonth}</button>
                  <button type="button" onClick={handleToday} className="px-2.5 py-1 text-xs font-semibold text-[#1456F0] hover:bg-white rounded-md transition-colors cursor-pointer">{t.today}</button>
                  <button type="button" onClick={handleNextMonth} className="px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white rounded-md transition-colors cursor-pointer">{t.nextMonth}</button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportMonthlyPdf}
                  className="text-xs font-medium bg-white text-slate-700 px-3 py-1 rounded-md border border-slate-200 hover:border-[#3370FF] hover:text-[#1456F0] flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  PDF
                </button>
                <span className="text-xs font-medium bg-lark-50 text-[#1456F0] px-3 py-1 rounded-md border border-[#B9D0FB] tabular-nums">
                  {meetings.length} {t.mtgSavedCount}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto -mx-2 px-2 pb-1">
              <div className="min-w-[600px]">
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500 mb-2">
              <div>{t.dayMon}</div><div>{t.dayTue}</div><div>{t.dayWed}</div><div>{t.dayThu}</div><div>{t.dayFri}</div><div className="text-rose-500">{t.daySat}</div><div className="text-rose-500">{t.daySun}</div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((item, index) => {
                if (!item.day) {
                  return <div key={`empty-${index}`} className="min-h-[100px] bg-slate-50 rounded-lg border border-dashed border-slate-200/70"></div>;
                }

                const dayMeetings = meetings.filter(m => m.date === item.dateStr);
                const isTodayCell = item.dateStr === todayDateStr;

                return (
                  <div key={item.dateStr} className={`min-h-[100px] border rounded-lg p-2 flex flex-col justify-between hover:border-[#3370FF]/60 transition-colors ${isTodayCell ? 'bg-lark-50 border-[#1456F0] ring-1 ring-[#1456F0]/25' : 'bg-slate-50/70 border-slate-200'}`}>
                    <div className="flex justify-between items-center">
                      <span className={`text-xs font-semibold font-mono tabular-nums ${isTodayCell ? 'w-6 h-6 rounded-full bg-[#1456F0] text-white flex items-center justify-center' : 'text-slate-700'}`}>{item.day}</span>
                      {dayMeetings.length > 0 && (
                        <span className="text-[10px] font-semibold text-[#1456F0] bg-lark-50 px-1.5 py-0.5 rounded tabular-nums">
                          {dayMeetings.length}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 mt-1.5 flex-1 overflow-y-auto max-h-[80px]">
                      {dayMeetings.map(m => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleOpenTrackingModal(m)}
                          className="w-full text-left bg-[#1456F0] hover:bg-[#0F46C8] text-white p-1.5 rounded-md text-xs font-medium transition-colors block cursor-pointer"
                        >
                          <div className="font-semibold truncate">{m.title}</div>
                          <div className="text-[10px] opacity-90 mt-0.5 tabular-nums">{m.start_time} · {m.location}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderContactsView = () => {
    const filteredContacts = contacts.filter(c => 
      c.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(contactSearch.toLowerCase()) ||
      c.department.toLowerCase().includes(contactSearch.toLowerCase()) ||
      c.user_id.toLowerCase().includes(contactSearch.toLowerCase())
    );

    return (
      <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-6 gap-2 shadow-sm shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 shrink-0 cursor-pointer" aria-label={t.openMenu}><Menu className="w-5 h-5" /></button>
            <Mail className="w-5 h-5 text-amber-500 shrink-0" />
            <h2 className="font-semibold text-slate-800 truncate text-sm sm:text-base">{t.contactsTitle}</h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {renderThemeToggleButton()}
            <button type="button" onClick={toggleLanguage} className="flex items-center gap-1 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-2.5 sm:px-3 rounded-md border border-slate-200 font-medium cursor-pointer uppercase">
              <Globe className="w-4 h-4" /> <span>{lang}</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-3 sm:p-6 space-y-4 sm:space-y-6">
          {currentRole === 'admin' && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-amber-600" />
                <span>{isEditingContact ? t.editContactTitle : t.addContactTitle}</span>
              </h3>
              <form onSubmit={handleSaveContact} className="grid grid-cols-1 md:grid-cols-6 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.colUserId}</label>
                  <input 
                    type="text" 
                    disabled={isEditingContact} 
                    value={selectedContact.user_id} 
                    onChange={(e) => setSelectedContact({...selectedContact, user_id: e.target.value})}
                    placeholder="NV003" 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:bg-slate-100" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.colFullName}</label>
                  <input 
                    type="text" 
                    value={selectedContact.name} 
                    onChange={(e) => setSelectedContact({...selectedContact, name: e.target.value})}
                    placeholder={t.fullNamePlaceholder} 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.colEmail}</label>
                  <input 
                    type="email" 
                    value={selectedContact.email} 
                    onChange={(e) => setSelectedContact({...selectedContact, email: e.target.value})}
                    placeholder="nvc@corp.com" 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.colDepartment}</label>
                  <select 
                    value={selectedContact.department} 
                    onChange={(e) => setSelectedContact({...selectedContact, department: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  >
                    <option value="Ban Giám Đốc">Ban Giám Đốc</option>
                    <option value="Nhân sự (HR)">Nhân sự (HR)</option>
                    <option value="Kỹ thuật (IT)">Kỹ thuật (IT)</option>
                    <option value="Kinh doanh (Sales)">Kinh doanh (Sales)</option>
                    <option value="Tài chính (Finance)">Tài chính (Finance)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.colPosition}</label>
                  <input 
                    type="text" 
                    value={selectedContact.position} 
                    onChange={(e) => setSelectedContact({...selectedContact, position: e.target.value})}
                    placeholder={t.positionPlaceholder} 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20" 
                  />
                </div>

                <div className="flex items-end gap-2">
                  <button type="submit" className="flex-1 bg-[#1456F0] hover:bg-[#0F46C8] text-white font-medium py-2 px-3 rounded-lg transition-colors text-sm cursor-pointer">
                    {isEditingContact ? t.save : t.addEmailBtn}
                  </button>
                  {isEditingContact && (
                    <button type="button" onClick={() => { setIsEditingContact(false); setSelectedContact({ user_id: '', name: '', email: '', department: 'Kỹ thuật (IT)', position: '' }); }} className="bg-slate-200 text-slate-700 py-2 px-2 rounded-lg text-sm cursor-pointer">
                      {t.cancel}
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input 
                  type="text"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder={t.searchContactPlaceholder}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all shadow-sm"
                />
              </div>
              <div className="text-xs text-slate-500 font-medium">{t.foundEmailsText.replace('{count}', filteredContacts.length)}</div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-600">
                <thead className="text-xs text-slate-500 uppercase bg-slate-100/70 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">{t.colUserId}</th>
                    <th className="px-6 py-3.5 font-semibold">{t.colFullName}</th>
                    <th className="px-6 py-3.5 font-semibold">{t.colEmail}</th>
                    <th className="px-6 py-3.5 font-semibold">{t.colDepartment}</th>
                    <th className="px-6 py-3.5 font-semibold">{t.colPosition}</th>
                    {currentRole === 'admin' && <th className="px-6 py-3.5 font-semibold text-right">{t.colAction}</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredContacts.map((item) => (
                    <tr key={item.user_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-800">{item.user_id}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">{item.name}</td>
                      <td className="px-6 py-4">
                        <a href={`mailto:${item.email}`} className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-medium bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100">
                          <Mail className="w-3.5 h-3.5" />
                          <span>{item.email}</span>
                        </a>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-1 text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200">
                          <Building className="w-3 h-3 text-slate-400" /> {item.department}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-medium">{item.position}</td>
                      {currentRole === 'admin' && (
                        <td className="px-6 py-4 text-right space-x-2">
                          <button 
                            onClick={() => { setSelectedContact(item); setIsEditingContact(true); }}
                            className="text-xs font-medium bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-600 px-2.5 py-1 rounded-md border border-slate-200 cursor-pointer"
                          >
                            {t.edit}
                          </button>
                          <button 
                            onClick={() => handleDeleteContact(item.user_id)}
                            className="text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-600 px-2.5 py-1 rounded-md border border-rose-200 cursor-pointer"
                          >
                            {t.delete}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAdminContactsView = () => {
    const deptStats = contacts.reduce((acc, c) => {
      acc[c.department] = (acc[c.department] || 0) + 1;
      return acc;
    }, {});

    return (
      <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-6 gap-2 shadow-sm shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 shrink-0 cursor-pointer" aria-label={t.openMenu}><Menu className="w-5 h-5" /></button>
            <Shield className="w-5 h-5 text-rose-500 shrink-0" />
            <h2 className="font-semibold text-slate-800 truncate text-sm sm:text-base">{t.adminContactsTitle}</h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {renderThemeToggleButton()}
            <button type="button" onClick={toggleLanguage} className="flex items-center gap-1 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-2.5 sm:px-3 rounded-md border border-slate-200 font-medium cursor-pointer uppercase">
              <Globe className="w-4 h-4" /> <span>{lang}</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-3 sm:p-6 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-200">
            <div className="p-4">
              <div className="text-xs font-medium text-slate-500">{t.statTotalEmails}</div>
              <div className="text-xl font-bold text-slate-800 mt-0.5 tabular-nums">{contacts.length}</div>
            </div>

            {Object.entries(deptStats).map(([dept, count]) => (
              <div key={dept} className="p-4">
                <div className="text-xs font-medium text-slate-500 truncate">{dept}</div>
                <div className="text-xl font-bold text-[#1456F0] mt-0.5 tabular-nums">{count}</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#1456F0]" /> {t.companyEmailList}
              </h3>
              <span className="text-xs text-slate-600 font-medium bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                {t.localJsonStorage}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-600">
                <thead className="text-xs text-slate-500 uppercase bg-slate-100/70 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">{t.colUserId}</th>
                    <th className="px-6 py-3.5 font-semibold">{t.colFullName}</th>
                    <th className="px-6 py-3.5 font-semibold">{t.colEmail}</th>
                    <th className="px-6 py-3.5 font-semibold">{t.colDepartment}</th>
                    <th className="px-6 py-3.5 font-semibold">{t.colPosition}</th>
                    <th className="px-6 py-3.5 font-semibold text-right">{t.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {contacts.map((item) => (
                    <tr key={item.user_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-800">{item.user_id}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">{item.name}</td>
                      <td className="px-6 py-4 font-mono text-indigo-600 font-medium">{item.email}</td>
                      <td className="px-6 py-4">{item.department}</td>
                      <td className="px-6 py-4">{item.position}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button 
                          onClick={() => { setSelectedContact(item); setIsEditingContact(true); setView('contacts'); }}
                          className="text-xs font-medium bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-600 px-3 py-1.5 rounded-md border border-slate-200 cursor-pointer"
                        >
                          {t.update}
                        </button>
                        <button 
                          onClick={() => handleDeleteContact(item.user_id)}
                          className="text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 rounded-md border border-rose-200 cursor-pointer"
                        >
                          {t.delete}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBrandingView = () => (
    <div className="flex-1 flex flex-col h-full bg-[#F5F6F7] overflow-hidden">
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-6 gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button type="button" onClick={() => setSidebarOpen(true)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 shrink-0 cursor-pointer" aria-label={t.openMenu}><Menu className="w-5 h-5" /></button>
          <Settings className="w-5 h-5 text-[#1456F0] shrink-0" />
          <h2 className="font-semibold text-slate-800 truncate text-sm sm:text-base">{t.brandingSettings}</h2>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {renderThemeToggleButton()}
          <button type="button" onClick={toggleLanguage} className="flex items-center gap-1 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-2.5 rounded-lg border border-slate-200 font-medium cursor-pointer uppercase">
            <Globe className="w-4 h-4" /> <span>{lang}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-3 sm:p-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.brandingCompanyName}</label>
              <input type="text" value={branding.companyName} onChange={(e) => setBranding(prev => ({ ...prev, companyName: e.target.value }))} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25" />
            </div>
            <div className="min-w-0">
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.brandingLogoUrl}</label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  placeholder="https://example.com/logo.png"
                  value={branding.logoUrl}
                  onChange={(e) => setBranding(prev => ({
                    ...prev,
                    logoUrl: e.target.value,
                    logoTransform: { x: 0, y: 0, zoom: 1, rotation: 0 }
                  }))}
                  className="flex-1 min-w-[140px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                />
                <label className="cursor-pointer bg-lark-50 hover:bg-lark-100 text-[#1456F0] font-medium px-3 py-2 rounded-lg text-sm shrink-0 flex items-center border border-[#B9D0FB] whitespace-nowrap">
                  {t.brandingUploadFromDevice}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleBrandingAssetUpload(e, 'logoUrl')} />
                </label>
                <button
                  type="button"
                  disabled={!branding.logoUrl}
                  onClick={() => setShowLogoCropModal(true)}
                  className="cursor-pointer bg-white hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed text-slate-700 font-medium px-3 py-2 rounded-lg text-sm shrink-0 flex items-center gap-1.5 border border-slate-300 whitespace-nowrap"
                  title={t.brandingEditCropTooltip}
                >
                  <Scissors className="w-4 h-4 text-[#1456F0]" />
                  <span>{t.brandingEditCropBtn}</span>
                </button>
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.brandingWatermarkUrl}</label>
              <div className="flex flex-wrap sm:flex-nowrap gap-2">
                <input type="text" placeholder="https://example.com/watermark.png" value={branding.bgWatermarkUrl} onChange={(e) => setBranding(prev => ({ ...prev, bgWatermarkUrl: e.target.value }))} className="flex-1 min-w-[180px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25" />
                <label className="cursor-pointer bg-lark-50 hover:bg-lark-100 text-[#1456F0] font-medium px-3 py-2 rounded-lg text-sm shrink-0 flex items-center border border-[#B9D0FB]">
                  {t.brandingUploadFromDevice}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleBrandingAssetUpload(e, 'bgWatermarkUrl')} />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t.brandingWatermarkOpacity} ({Math.round(branding.watermarkOpacity * 100)}%)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0.05"
                  max="0.85"
                  step="0.05"
                  value={branding.watermarkOpacity}
                  onChange={(e) => setBranding(prev => ({ ...prev, watermarkOpacity: parseFloat(e.target.value) }))}
                  className="flex-1 accent-[#1456F0] cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-600 w-10 text-right tabular-nums">
                  {Math.round(branding.watermarkOpacity * 100)}%
                </span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.brandingWatermarkFit}</label>
              <select
                value={branding.watermarkFit}
                onChange={(e) => setBranding(prev => ({ ...prev, watermarkFit: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="cover">{t.brandingFitCover}</option>
                <option value="contain">{t.brandingFitContain}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.brandingSidebarColor}</label>
              <div className="flex gap-2">
                <input type="color" value={branding.leftSidebarColor} onChange={(e) => setBranding(prev => ({ ...prev, leftSidebarColor: e.target.value }))} className="h-10 w-14 rounded border border-slate-300 bg-white p-1 cursor-pointer shrink-0" />
                <input type="text" value={branding.leftSidebarColor} onChange={(e) => setBranding(prev => ({ ...prev, leftSidebarColor: e.target.value }))} className="flex-1 min-w-0 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.brandingRightSidebarColor}</label>
              <div className="flex gap-2">
                <input type="color" value={branding.rightSidebarColor} onChange={(e) => setBranding(prev => ({ ...prev, rightSidebarColor: e.target.value }))} className="h-10 w-14 rounded border border-slate-300 bg-white p-1 cursor-pointer shrink-0" />
                <input type="text" value={branding.rightSidebarColor} onChange={(e) => setBranding(prev => ({ ...prev, rightSidebarColor: e.target.value }))} className="flex-1 min-w-0 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-3 py-2 text-xs font-medium text-slate-600 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span>{t.brandingPreviewSidebar}</span>
                {branding.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setShowLogoCropModal(true)}
                    className="text-[#1456F0] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Scissors className="w-3.5 h-3.5" /> {t.brandingAdjustCrop}
                  </button>
                )}
              </div>
              <div className="p-4 flex items-center gap-3 text-white font-semibold text-base" style={{ backgroundColor: branding.leftSidebarColor }}>
                {branding.logoUrl ? (
                  <div className="w-10 h-10 shrink-0 rounded-full overflow-hidden bg-white logo-surface-white ring-2 ring-white/15">
                    <img src={branding.logoUrl} alt={t.brandingPreviewSidebar} style={getLogoImageStyle()} className="w-full h-full object-cover object-center block" />
                  </div>
                ) : (
                  <Bot className="w-6 h-6 shrink-0 text-[#3370FF]" />
                )}
                <span className="truncate">{branding.companyName || t.appTitle}</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-3 py-2 text-xs font-medium text-slate-600 bg-slate-50 border-b border-slate-200">
                {t.brandingPreviewWatermark} ({Math.round(branding.watermarkOpacity * 100)}%)
              </div>
              <div className="relative h-24 bg-[#F5F6F7] flex items-center justify-center overflow-hidden">
                {branding.bgWatermarkUrl ? (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <img
                      src={branding.bgWatermarkUrl}
                      alt={t.brandingPreviewWatermark}
                      className={
                        branding.watermarkFit === 'contain'
                          ? 'max-w-[80%] max-h-[80%] w-auto h-auto object-contain select-none'
                          : 'w-full h-full object-cover object-center select-none'
                      }
                      style={{ opacity: branding.watermarkOpacity }}
                    />
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">{t.brandingNoWatermark}</span>
                )}
                <div className="relative z-10 px-3 py-1.5 rounded-lg bg-white/95 border border-slate-200 text-xs text-slate-700">
                  {t.brandingSampleMessage}
                </div>
              </div>
            </div>
          </div>

          <button type="button" onClick={handleSaveBranding} className="mt-5 px-4 py-2 bg-[#1456F0] text-white rounded-lg text-sm font-medium hover:bg-[#0F46C8] transition-colors cursor-pointer">
            {t.brandingSaveBtn}
          </button>
        </div>
      </div>
    </div>
  );

  const renderUserManagementView = () => {
    const q = normalizeSearchText(userSearch.trim());
    const filteredUsers = userList.filter((u) => {
      if (!q) return true;
      return (
        normalizeSearchText(u.user_id || '').includes(q) ||
        normalizeSearchText(u.name || '').includes(q) ||
        normalizeSearchText(u.email || '').includes(q) ||
        normalizeSearchText(u.position || '').includes(q) ||
        normalizeSearchText(u.role || '').includes(q)
      );
    });

    return (
      <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-6 gap-2 shadow-sm shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 shrink-0 cursor-pointer" aria-label={t.openMenu}><Menu className="w-5 h-5" /></button>
            <Users className="w-5 h-5 text-indigo-500 shrink-0" />
            <h2 className="font-semibold text-slate-800 truncate text-sm sm:text-base">{t.userTableTitle}</h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {renderThemeToggleButton()}
            <button type="button" onClick={toggleLanguage} className="flex items-center gap-1 text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-2.5 sm:px-3 rounded-md border border-slate-200 font-medium cursor-pointer uppercase">
              <Globe className="w-4 h-4" /> <span>{lang}</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-3 sm:p-6 space-y-4 sm:space-y-6">
          {passwordResetRequests.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-amber-900 flex items-center gap-2 text-sm sm:text-base">
                  <Key className="w-5 h-5 text-amber-600 shrink-0" />
                  <span>Yêu cầu đặt lại mật khẩu đang chờ duyệt ({passwordResetRequests.length})</span>
                </h3>
              </div>
              <div className="space-y-2">
                {passwordResetRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-amber-200 rounded-lg px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-semibold text-sm text-slate-800">{req.user_id}</span>
                        <span className="text-sm text-slate-700">{req.user_name}</span>
                        {req.role && (
                          <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {req.role}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Đang chờ phê duyệt để nhân viên tự đổi mật khẩu mới
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handlePasswordResetDecision(req.id, 'approve')}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Đồng ý
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePasswordResetDecision(req.id, 'reject')}
                        className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Từ chối
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-indigo-600" />
              <span>{isEditingUser ? t.editUserTitle : t.addUserTitle}</span>
            </h3>
            <form onSubmit={handleSaveUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.colUserId}</label>
                <input 
                  type="text" 
                  disabled={isEditingUser} 
                  value={selectedUser.user_id} 
                  onChange={(e) => setSelectedUser({...selectedUser, user_id: e.target.value})}
                  placeholder="NV003" 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 font-mono" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.colFullName}</label>
                <input 
                  type="text" 
                  value={selectedUser.name} 
                  onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})}
                  placeholder={t.fullNamePlaceholder} 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.colEmail}</label>
                <input 
                  type="email" 
                  value={selectedUser.email || ''} 
                  onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})}
                  placeholder="nvc@corp.com" 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.colPosition}</label>
                <input 
                  type="text" 
                  value={selectedUser.position || ''} 
                  onChange={(e) => setSelectedUser({...selectedUser, position: e.target.value})}
                  placeholder="Senior Specialist" 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.roleRbacLabel}</label>
                <select 
                  value={selectedUser.role} 
                  onChange={(e) => setSelectedUser({...selectedUser, role: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white"
                >
                  {ROLES.map(r => (
                    <option key={r.id} value={r.id}>{lang === 'vi' ? r.labelVi : r.labelEn}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t.passwordLabel}</label>
                <input 
                  type="text" 
                  value={selectedUser.password || ''} 
                  onChange={(e) => setSelectedUser({...selectedUser, password: e.target.value})}
                  placeholder={isEditingUser ? t.passwordKeepPlaceholder : t.passwordInputPlaceholder} 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">{t.colStatusPresent}</label>
                <select 
                  value={selectedUser.is_active ? 'active' : 'inactive'} 
                  onChange={(e) => setSelectedUser({...selectedUser, is_active: e.target.value === 'active'})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 font-medium"
                >
                  <option value="active">{t.statusActive}</option>
                  <option value="inactive">{t.statusInactive}</option>
                </select>
              </div>

              <div className="flex items-end gap-2">
                <button type="submit" className="flex-1 bg-[#1456F0] hover:bg-[#0F46C8] text-white font-medium py-2 px-3 rounded-lg transition-colors text-sm cursor-pointer">
                  {isEditingUser ? t.save : t.add}
                </button>
                {isEditingUser && (
                  <button
                    type="button"
                    onClick={() => { setIsEditingUser(false); setSelectedUser({ user_id: '', name: '', email: '', position: '', role: 'hr', password: '', is_active: true }); }}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-700 py-2 px-2.5 rounded-lg text-sm cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label={t.searchUserPlaceholder}
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder={t.searchUserPlaceholder}
                  className="w-full pl-10 pr-9 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/20 focus:border-[#1456F0] transition-colors"
                />
                {userSearch && (
                  <button
                    type="button"
                    onClick={() => setUserSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowUserPasswords(prev => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer whitespace-nowrap transition-colors"
                >
                  {showUserPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showUserPasswords ? t.hidePasswords : t.showPasswords}</span>
                </button>
                <div className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600 whitespace-nowrap tabular-nums">
                  {t.foundUsers}: <span className="ml-1 text-[#1456F0]">{filteredUsers.length}</span>
                  <span className="mx-1 text-slate-400">/</span>
                  <span>{userList.length}</span>
                  <span className="ml-1 text-slate-500 font-normal">{t.usersUnit}</span>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-600">
                <thead className="text-xs text-slate-500 uppercase bg-slate-100/70 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold whitespace-nowrap">{t.colUserId}</th>
                    <th className="px-6 py-3.5 font-semibold whitespace-nowrap">{t.colFullName}</th>
                    <th className="px-6 py-3.5 font-semibold whitespace-nowrap">{t.colEmail}</th>
                    <th className="px-6 py-3.5 font-semibold whitespace-nowrap">{t.colPosition}</th>
                    <th className="px-6 py-3.5 font-semibold whitespace-nowrap">{t.colAccess}</th>
                    <th className="px-6 py-3.5 font-semibold whitespace-nowrap">{t.passwordLabel}</th>
                    <th className="px-6 py-3.5 font-semibold whitespace-nowrap">{t.colStatusPresent}</th>
                    <th className="px-6 py-3.5 font-semibold text-right whitespace-nowrap">{t.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-10 text-center text-sm text-slate-500">
                        {t.noMatchingUsers}
                      </td>
                    </tr>
                  ) : filteredUsers.map((u) => {
                    const pendingReset = passwordResetRequests.find(
                      (req) => req.user_id === u.user_id
                    );
                    return (
                    <tr key={u.user_id} className={`transition-colors ${pendingReset ? 'bg-amber-50/70 hover:bg-amber-50' : 'hover:bg-slate-50/80'}`}>
                      <td className="px-6 py-4 font-bold text-slate-800 font-mono whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span>{u.user_id}</span>
                          {pendingReset && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                              <Clock className="w-3 h-3" />
                              Quên MK
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700 whitespace-nowrap">{u.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {u.email ? (
                          <a
                            href={`mailto:${u.email}`}
                            className="inline-flex items-center gap-1.5 text-[#1456F0] hover:text-[#0F46C8] font-medium bg-lark-50 px-2.5 py-1 rounded-md border border-[#B9D0FB] text-xs"
                          >
                            <Mail className="w-3.5 h-3.5 shrink-0" />
                            <span>{u.email}</span>
                          </a>
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-medium whitespace-nowrap">{u.position || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-200 uppercase">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {u.password ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            {showUserPasswords ? u.password : '••••••'}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          title={t.toggleStatusTooltip}
                          className="focus:outline-none cursor-pointer"
                        >
                          {u.is_active ? (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-200 transition-colors">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {t.statusActive}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-rose-700 font-medium bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-full border border-rose-200 transition-colors">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> {t.statusInactive}
                            </span>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {pendingReset && (
                            <>
                              <button
                                type="button"
                                onClick={() => handlePasswordResetDecision(pendingReset.id, 'approve')}
                                className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-md transition-colors cursor-pointer"
                              >
                                Chấp nhận
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePasswordResetDecision(pendingReset.id, 'reject')}
                                className="text-xs font-semibold bg-white hover:bg-rose-50 text-rose-600 px-2.5 py-1.5 rounded-md border border-rose-200 transition-colors cursor-pointer"
                              >
                                Không
                              </button>
                            </>
                          )}
                          <button 
                            type="button"
                            onClick={() => { setSelectedUser({ ...u, email: u.email || '', position: u.position || '', password: '' }); setIsEditingUser(true); }}
                            className="text-xs font-medium bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 px-3 py-1.5 rounded-md border border-slate-200 transition-colors cursor-pointer"
                          >
                            {t.edit}
                          </button>
                          {u.user_id !== 'ADMIN01' && u.user_id !== userInfo?.user_id && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              className="inline-flex items-center gap-1 text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-600 px-2.5 py-1.5 rounded-md border border-rose-200 transition-colors cursor-pointer"
                              title={t.delete}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t.delete}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] w-full bg-[#F5F6F7] font-sans overflow-hidden">
      {sidebarOpen && <div className="fixed inset-0 bg-slate-900/60 z-40 md:hidden backdrop-blur-[1px]" onClick={() => setSidebarOpen(false)} />}
      {renderSidebar()}
      
      {/* KHUNG NỘI DUNG CHÍNH (Áp dụng Background Watermark mờ) */}
      <main 
        className="flex-1 min-h-0 overflow-y-auto relative bg-[#F5F6F7]"
      >
        {branding.bgWatermarkUrl && (
          <div className={`absolute inset-0 pointer-events-none z-0 flex items-center justify-center overflow-hidden ${branding.watermarkFit === 'contain' ? 'pt-14 pb-28 px-8' : ''}`}>
            <img
              src={branding.bgWatermarkUrl}
              alt={t.brandingPreviewWatermark}
              className={
                branding.watermarkFit === 'contain'
                  ? 'max-w-[75%] max-h-[80%] w-auto h-auto object-contain select-none'
                  : 'w-full h-full object-cover object-center select-none'
              }
              style={{ opacity: branding.watermarkOpacity }}
            />
          </div>
        )}

        <div className="relative z-10 h-full w-full overflow-hidden">
          {view === 'chat' && renderChatArea()}
          {view === 'database' && renderDatabaseView()}
          {view === 'tasks' && renderTasksView()}
          {view === 'meetings' && renderMeetingsView()}
          {view === 'users' && currentRole === 'admin' && renderUserManagementView()}
          {view === 'branding' && renderBrandingView()}
        </div>
      </main>

      {/* THANH TRUY CẬP NHANH BÊN PHẢI (DESKTOP) */}
      <aside
        aria-label={t.rightQuickAccessLabel}
        style={
          darkMode && (!branding.rightSidebarColor || branding.rightSidebarColor.toLowerCase() === '#ffffff')
            ? undefined
            : { backgroundColor: branding.rightSidebarColor || '#ffffff' }
        }
        className="hidden md:flex w-14 shrink-0 bg-white border-l border-slate-200 flex-col items-center py-3 gap-2 z-20"
      >
        <button
          type="button"
          onClick={() => setIsNotificationSidebarOpen(open => !open)}
          title={t.notificationsTitle}
          aria-label={t.notificationsTitle}
          aria-expanded={isNotificationSidebarOpen}
          className={`relative w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
            isNotificationSidebarOpen
              ? 'bg-lark-50 text-[#1456F0] border-[#B9D0FB] shadow-xs'
              : 'bg-slate-50/70 hover:bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          <Bell className="w-5 h-5" />
          {unreadNotificationCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums leading-none">
              {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
            </span>
          )}
        </button>

        <div className="w-8 border-t border-slate-200 my-0.5" />

        <button
          type="button"
          onClick={() => navigateToView('tasks')}
          title={t.tasks}
          aria-label={t.tasks}
          className={`relative w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
            view === 'tasks'
              ? 'bg-lark-50 text-[#1456F0] border-[#B9D0FB] shadow-xs'
              : 'bg-slate-50/70 hover:bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          <CheckSquare className="w-5 h-5" />
          {unreadCountFor('task') > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums leading-none">
              {unreadCountFor('task') > 99 ? '99+' : unreadCountFor('task')}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigateToView('meetings')}
          title={t.meetings}
          aria-label={t.meetings}
          className={`relative w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
            view === 'meetings'
              ? 'bg-lark-50 text-[#1456F0] border-[#B9D0FB] shadow-xs'
              : 'bg-slate-50/70 hover:bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          <CalendarIcon className="w-5 h-5" />
          {unreadCountFor('meeting') > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-[#1456F0] text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums leading-none">
              {unreadCountFor('meeting') > 99 ? '99+' : unreadCountFor('meeting')}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigateToView('database')}
          title={t.database}
          aria-label={t.database}
          className={`relative w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
            view === 'database'
              ? 'bg-lark-50 text-[#1456F0] border-[#B9D0FB] shadow-xs'
              : 'bg-slate-50/70 hover:bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          <Database className="w-5 h-5" />
          {unreadCountFor('document') > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums leading-none">
              {unreadCountFor('document') > 99 ? '99+' : unreadCountFor('document')}
            </span>
          )}
        </button>

        <div className="mt-auto flex flex-col items-center gap-2 pt-2 border-t border-slate-200 w-9">
          <button
            type="button"
            onClick={() => navigateToView('chat')}
            title={t.navChat}
            aria-label={t.navChat}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              view === 'chat'
                ? 'bg-lark-50 text-[#1456F0] border-[#B9D0FB] shadow-xs'
                : 'bg-slate-50/70 hover:bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
          </button>

          {currentRole === 'admin' && (
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              title={t.uploadBtn}
              aria-label={t.uploadBtn}
              className="w-10 h-10 rounded-xl border border-[#B9D0FB] bg-lark-50 hover:bg-lark-100 text-[#1456F0] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {isLoggedIn && isNotificationSidebarOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 bg-slate-900/15 cursor-default"
            aria-label={t.notificationsClose}
            onClick={() => setIsNotificationSidebarOpen(false)}
          />
          <aside className="fixed top-0 right-0 md:right-14 bottom-0 z-40 w-80 max-w-[calc(100vw-3.5rem)] bg-white border-l border-slate-200 shadow-2xl flex flex-col">
            <header className="px-4 py-3.5 border-b border-slate-200 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-800 text-sm">{t.notificationsTitle}</h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {unreadNotificationCount} {t.notificationsUnread}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={unreadNotificationCount === 0}
                  onClick={async () => {
                    try {
                      await markNotificationRead();
                    } catch (error) {
                      console.error('Unable to mark all notifications as read:', error);
                      setNotificationError(t.notificationsUpdateError);
                    }
                  }}
                  className="p-2 text-slate-500 hover:text-[#1456F0] hover:bg-lark-50 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  title={t.notificationsMarkAllRead}
                  aria-label={t.notificationsMarkAllRead}
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsNotificationSidebarOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                  aria-label={t.notificationsClose}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>
            {notificationError && (
              <div className="px-4 py-2 text-xs text-rose-700 bg-rose-50 border-b border-rose-200">
                {notificationError}
              </div>
            )}
            <div className="flex-1 overflow-y-auto">
              {notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`w-full px-4 py-3 border-b border-slate-100 flex gap-2 items-start transition-colors ${notification.is_read ? 'bg-white' : 'bg-lark-50'}`}
                >
                  <button
                    type="button"
                    onClick={() => handleNotificationClick(notification)}
                    className="min-w-0 flex-1 text-left flex gap-3 hover:opacity-90 cursor-pointer"
                  >
                    <span className="mt-0.5 shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 text-[#1456F0] border border-slate-200">
                      {getNotificationIcon(notification.type)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-500">
                          {getNotificationTypeLabel(notification.type)}
                        </span>
                        {!notification.is_read && <span className="w-2 h-2 shrink-0 rounded-full bg-[#1456F0]" />}
                      </span>
                      <span className="block text-sm font-semibold text-slate-800 mt-0.5">{notification.title}</span>
                      <span className="block text-xs text-slate-600 mt-0.5 leading-relaxed">{notification.message}</span>
                      <span className="block text-[11px] text-slate-400 mt-1.5 tabular-nums">{formatNotificationTime(notification.created_at)}</span>
                    </span>
                  </button>
                  {notification.is_read && (
                    <button
                      type="button"
                      onClick={() => handleDeleteNotification(notification.id)}
                      className="shrink-0 mt-1 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title={t.deleteReadNotification}
                      aria-label={t.deleteReadNotification}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {notifications.length === 0 && !notificationError && (
                <div className="px-6 py-12 text-center">
                  <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm font-medium text-slate-600">{t.notificationsEmptyTitle}</p>
                  <p className="text-xs text-slate-400 mt-1">{t.notificationsEmptySubtitle}</p>
                </div>
              )}
            </div>
          </aside>
        </>
      )}

      {isLoggedIn && toastNotifications.length > 0 && (
        <div
          aria-label={t.notificationsTitle}
          className="fixed bottom-20 right-4 z-[70] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 md:bottom-5 md:right-20"
        >
          {toastNotifications.map(notification => (
            <NotificationToast
              key={notification.id}
              notification={notification}
              icon={getNotificationIcon(notification.type)}
              typeLabel={getNotificationTypeLabel(notification.type)}
              timeLabel={formatNotificationTime(notification.created_at)}
              closeLabel={t.notificationsClose}
              onSelect={handleNotificationClick}
              onDismiss={notificationId => setToastNotifications(previous => (
                previous.filter(item => item.id !== notificationId)
              ))}
            />
          ))}
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        aria-label={t.mobileNavLabel}
        className="md:hidden shrink-0 bg-white border-t border-slate-200 px-2 py-1.5 pb-safe grid grid-cols-5 gap-1 z-30"
      >
        <button
          type="button"
          onClick={() => navigateToView('chat')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
            view === 'chat' ? 'bg-lark-50 text-[#1456F0]' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-5 h-5 mb-0.5" />
          <span>{t.navChat}</span>
        </button>

        <button
          type="button"
          onClick={() => navigateToView('database')}
          className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
            view === 'database' ? 'bg-lark-50 text-[#1456F0]' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-5 h-5 mb-0.5" />
          <span>{t.navDocs}</span>
          {unreadCountFor('document') > 0 && (
            <span className="absolute top-1 right-2.5 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums">
              {unreadCountFor('document') > 99 ? '99+' : unreadCountFor('document')}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigateToView('tasks')}
          className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
            view === 'tasks' ? 'bg-lark-50 text-[#1456F0]' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CheckSquare className="w-5 h-5 mb-0.5" />
          <span>{t.navTasks}</span>
          {unreadCountFor('task') > 0 && (
            <span className="absolute top-1 right-2.5 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums">
              {unreadCountFor('task') > 99 ? '99+' : unreadCountFor('task')}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigateToView('meetings')}
          className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
            view === 'meetings' ? 'bg-lark-50 text-[#1456F0]' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CalendarIcon className="w-5 h-5 mb-0.5" />
          <span>{t.navMeetings}</span>
          {unreadCountFor('meeting') > 0 && (
            <span className="absolute top-1 right-2.5 min-w-[16px] h-4 px-1 bg-[#1456F0] text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums">
              {unreadCountFor('meeting') > 99 ? '99+' : unreadCountFor('meeting')}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span>{t.navMenu}</span>
        </button>
      </nav>

      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[92dvh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#1456F0]" /> {t.uploadModalTitle}
              </h3>
              <button type="button" onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">{t.uploadSelectFileLabel}</label>
                <div className="flex items-center gap-3 p-1.5 rounded-lg border border-slate-200 bg-slate-50">
                  <label className="shrink-0 py-1.5 px-3.5 rounded-md text-xs font-semibold bg-lark-50 text-[#1456F0] hover:bg-lark-100 border border-[#B9D0FB] cursor-pointer transition-colors">
                    {t.chooseFileBtn}
                    <input
                      type="file"
                      accept=".pdf,.docx,.xls,.xlsx,.txt,.md"
                      onChange={(e) => setUploadFileObj(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>
                  <span className="text-xs text-slate-600 truncate">
                    {uploadFileObj ? uploadFileObj.name : t.noFileChosen}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">{t.uploadCategoryLabel}</label>
                <select 
                  value={uploadCategoryTag} 
                  onChange={(e) => setUploadCategoryTag(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                >
                  {CATEGORY_TAGS.map(tag => (
                    <option key={tag} value={tag}>{getCategoryTagLabel(tag)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">{t.uploadAccessLabel}</label>
                <select 
                  value={uploadAccessRole} 
                  onChange={(e) => setUploadAccessRole(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                >
                  <option value="all">{t.allStaff}</option>
                  <option value="hr">Nhân sự (HR)</option>
                  <option value="it">Kỹ thuật (IT)</option>
                  <option value="sales">Kinh doanh (Sales)</option>
                  <option value="admin">{t.adminOnly}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">{t.uploadDownloadLabel}</label>
                <select 
                  value={uploadAllowDownload} 
                  onChange={(e) => setUploadAllowDownload(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                >
                  <option value="role_based">{t.downloadRoleBasedAdmin}</option>
                  <option value="all">{t.allStaff}</option>
                  <option value="admin_only">{t.adminOnly}</option>
                </select>
              </div>

              <button 
                type="submit" 
                disabled={isUploading || !uploadFileObj}
                className="w-full bg-[#1456F0] hover:bg-[#0F46C8] disabled:bg-slate-300 text-white font-medium py-2.5 rounded-lg transition-colors text-sm mt-2 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isUploading ? t.uploadSubmittingBtn : t.uploadSubmitBtn}
              </button>
            </form>
          </div>
        </div>
      )}

      {showCreateTaskModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[92dvh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-[#1456F0]" /> {t.modalTaskTitle}
              </h3>
              <button type="button" onClick={() => setShowCreateTaskModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">{t.taskNameInput}</label>
                <input 
                  type="text" 
                  value={newTaskForm.title}
                  onChange={(e) => setNewTaskForm({...newTaskForm, title: e.target.value})}
                  placeholder={t.taskNamePlaceholder}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">{t.taskDescInput}</label>
                <textarea 
                  value={newTaskForm.description}
                  onChange={(e) => setNewTaskForm({...newTaskForm, description: e.target.value})}
                  placeholder={t.taskDescPlaceholder}
                  rows={3}
                  className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.taskDeptInput}</label>
                  <select 
                    value={newTaskForm.department}
                    onChange={(e) => setNewTaskForm({...newTaskForm, department: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  >
                    <option value="it">Kỹ thuật (IT)</option>
                    <option value="hr">Nhân sự (HR)</option>
                    <option value="sales">Kinh doanh</option>
                    <option value="all">{t.taskDeptAll}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.taskPriorityInput}</label>
                  <select 
                    value={newTaskForm.priority}
                    onChange={(e) => setNewTaskForm({...newTaskForm, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  >
                    <option value="Gấp">{getPriorityLabel('Gấp')}</option>
                    <option value="Cao">{getPriorityLabel('Cao')}</option>
                    <option value="Trung bình">{getPriorityLabel('Trung bình')}</option>
                    <option value="Thấp">{getPriorityLabel('Thấp')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.taskAssigneeNameInput}</label>
                  <input 
                    type="text" 
                    value={newTaskForm.assignee_name}
                    onChange={(e) => setNewTaskForm({...newTaskForm, assignee_name: e.target.value})}
                    placeholder={t.taskAssigneePlaceholder}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.taskDeadline}</label>
                  <input 
                    type="date" 
                    value={newTaskForm.deadline}
                    onChange={(e) => setNewTaskForm({...newTaskForm, deadline: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full bg-[#1456F0] hover:bg-[#0F46C8] text-white font-medium py-2.5 rounded-lg text-sm transition-colors mt-2 cursor-pointer"
              >
                {t.btnConfirmTask}
              </button>
            </form>
          </div>
        </div>
      )}

      {showCreateMeetingModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[92dvh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-[#1456F0]" /> {t.modalMeetingTitle}
              </h3>
              <button type="button" onClick={() => setShowCreateMeetingModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMeetingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">{t.mtgTitleInput}</label>
                <input 
                  type="text" 
                  value={newMeetingForm.title}
                  onChange={(e) => setNewMeetingForm({...newMeetingForm, title: e.target.value})}
                  placeholder={t.mtgTitlePlaceholder}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.mtgDateInput}</label>
                  <input 
                    type="date" 
                    value={newMeetingForm.date}
                    onChange={(e) => setNewMeetingForm({...newMeetingForm, date: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.mtgLocationInput}</label>
                  <input 
                    type="text" 
                    value={newMeetingForm.location}
                    onChange={(e) => setNewMeetingForm({...newMeetingForm, location: e.target.value})}
                    placeholder={t.mtgLocationPlaceholder}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.mtgStartInput}</label>
                  <input 
                    type="time" 
                    value={newMeetingForm.start_time}
                    onChange={(e) => setNewMeetingForm({...newMeetingForm, start_time: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.mtgEndInput}</label>
                  <input 
                    type="time" 
                    value={newMeetingForm.end_time}
                    onChange={(e) => setNewMeetingForm({...newMeetingForm, end_time: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.mtgLeadInput}</label>
                  <input 
                    type="text" 
                    value={newMeetingForm.lead}
                    onChange={(e) => setNewMeetingForm({...newMeetingForm, lead: e.target.value})}
                    placeholder={t.mtgLeadPlaceholder}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{t.mtgSecretaryInput}</label>
                  <input 
                    type="text" 
                    value={newMeetingForm.secretary_name}
                    onChange={(e) => setNewMeetingForm({...newMeetingForm, secretary_name: e.target.value})}
                    placeholder={t.mtgSecretaryPlaceholder}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                  />
                </div>
              </div>

              {currentRole === 'admin' && (
                <div>
                  <div className="flex items-center justify-between mb-2 gap-2">
                    <label className="block text-xs font-medium text-slate-600">
                      {t.mtgAttendees} ({(newMeetingForm.attendees || []).length} {t.mtgSelected})
                    </label>
                    <div className="flex items-center gap-2 text-[11px]">
                      <button type="button" onClick={handleSelectAllAttendees} className="text-[#1456F0] font-semibold hover:underline cursor-pointer">{t.mtgSelectFiltered}</button>
                      <span className="text-slate-300">|</span>
                      <button type="button" onClick={handleClearAttendees} className="text-slate-500 font-medium hover:text-slate-700 cursor-pointer">{t.mtgClearAttendees}</button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <label htmlFor="meeting-attendee-role" className="text-xs text-slate-500 shrink-0">{t.mtgAttendeeRoleFilter}</label>
                    <select
                      id="meeting-attendee-role"
                      value={attendeeRoleFilter}
                      onChange={(e) => setAttendeeRoleFilter(e.target.value)}
                      className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25"
                    >
                      <option value="all">{t.mtgAllRoles}</option>
                      {ROLES.map(role => (
                        <option key={role.id} value={role.id}>{role.labelVi}</option>
                      ))}
                      <option value="unassigned">{t.mtgUnassignedRole}</option>
                    </select>
                  </div>
                  <div className="max-h-28 overflow-y-auto border border-slate-200 rounded-lg p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-slate-50">
                    {visibleAttendeeContacts.map(contact => {
                      const selected = newMeetingForm.attendees?.some(attendee => attendee.user_id === contact.user_id);
                      return (
                        <label key={contact.user_id} className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-xs cursor-pointer border transition-colors ${selected ? 'bg-lark-50 border-[#B9D0FB] text-[#1456F0]' : 'bg-white border-slate-200 text-slate-700'}`}>
                          <input
                            type="checkbox"
                            checked={Boolean(selected)}
                            onChange={() => handleToggleMeetingAttendee(contact)}
                            className="w-3.5 h-3.5 rounded accent-[#1456F0]"
                          />
                          <span className="truncate font-medium">{contact.name}</span>
                          <span className="ml-auto text-[10px] text-slate-400 font-mono">{contact.user_id}</span>
                        </label>
                      );
                    })}
                    {visibleAttendeeContacts.length === 0 && (
                      <div className="col-span-full text-xs text-slate-400 py-3 text-center">{t.mtgNoAttendees}</div>
                    )}
                  </div>
                </div>
              )}

              <button 
                type="submit" 
                className="w-full bg-[#1456F0] hover:bg-[#0F46C8] text-white font-medium py-2.5 rounded-lg text-sm transition-colors mt-2 cursor-pointer"
              >
                {t.btnConfirmMeeting}
              </button>
            </form>
          </div>
        </div>
      )}

      {showMeetingModal && selectedMeeting && (() => {
        const canManageSelectedMeeting = currentRole === 'admin' || selectedMeeting?.secretary === userInfo?.user_id;
        return (
        <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" className="bg-white rounded-2xl p-5 sm:p-6 max-w-4xl w-full shadow-2xl border border-slate-200 max-h-[92dvh] overflow-y-auto">
            <div className="flex justify-between items-start gap-3 mb-4">
              <div className="min-w-0">
                <span className="text-xs font-mono font-semibold text-[#1456F0] bg-lark-50 px-2.5 py-1 rounded-md border border-[#B9D0FB]">{selectedMeeting.id}</span>
                <h3 className="font-bold text-slate-800 text-lg sm:text-xl mt-2">{selectedMeeting.title}</h3>
                <div className="text-xs text-slate-500 mt-2 flex items-center gap-4 flex-wrap">
                  <span className="flex items-center gap-1 font-medium tabular-nums"><Clock className="w-4 h-4 text-[#1456F0]" /> {selectedMeeting.start_time} - {selectedMeeting.end_time} ({selectedMeeting.date})</span>
                  <span className="flex items-center gap-1 font-medium"><Building className="w-4 h-4 text-[#1456F0]" /> {selectedMeeting.location}</span>
                  <span className="flex items-center gap-1 font-medium"><User className="w-4 h-4 text-[#1456F0]" /> {t.mtgLeadInput}: <strong>{selectedMeeting.lead || t.unassigned}</strong></span>
                </div>
              </div>
              <button type="button" onClick={() => setShowMeetingModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-5 border-t border-slate-200 pt-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-[#1456F0]" /> {t.trackingTitle}
                  </h4>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {t.presentCount} <strong className="text-emerald-600">{trackingAttendees.filter(a => a.status === 'present').length}</strong> · {t.absentCount} <strong className="text-rose-600">{trackingAttendees.filter(a => a.status === 'absent').length}</strong>
                  </span>
                </div>

                <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 text-center">{t.colAttendance}</th>
                        <th className="px-4 py-3">{t.colUserId}</th>
                        <th className="px-4 py-3">{t.colFullName}</th>
                        <th className="px-4 py-3">{t.colStatusPresent}</th>
                        <th className="px-4 py-3">{t.colAbsentReason}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {trackingAttendees.map(att => (
                        <tr key={att.user_id} className="hover:bg-slate-100/50 transition-colors">
                          <td className="px-4 py-3 text-center">
                            <input 
                              type="checkbox"
                              checked={att.status === 'present'}
                              disabled={!canManageSelectedMeeting}
                              onChange={() => handleToggleAttendance(att.user_id)}
                              className="w-4 h-4 accent-[#1456F0] rounded border-slate-300 cursor-pointer disabled:cursor-not-allowed"
                            />
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-slate-800 whitespace-nowrap">{att.user_id}</td>
                          <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{att.name}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {att.status === 'present' ? (
                              <span className="text-emerald-700 font-medium bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 inline-block">{t.statusPresent}</span>
                            ) : (
                              <span className="text-rose-700 font-medium bg-rose-50 px-2.5 py-0.5 rounded-md border border-rose-200 inline-block">{t.statusAbsent}</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {att.status === 'absent' ? (
                              <input 
                                type="text"
                                aria-label={`${t.colAbsentReason} ${att.name}`}
                                disabled={!canManageSelectedMeeting}
                                value={att.reason || ''}
                                onChange={(e) => handleReasonChange(att.user_id, e.target.value)}
                                placeholder={t.absentReasonPlaceholder}
                                className="w-full min-w-[140px] px-2.5 py-1 bg-white border border-rose-200 rounded text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 disabled:opacity-60"
                              />
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-600 mb-2">{t.mtgSummaryTitle}</h4>
                <textarea 
                  aria-label={t.mtgSummaryTitle}
                  disabled={!canManageSelectedMeeting}
                  value={summaryInput}
                  onChange={(e) => setSummaryInput(e.target.value)}
                  placeholder={t.mtgSummaryPlaceholder}
                  className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1456F0]/25 font-sans leading-relaxed disabled:opacity-70"
                  rows={4}
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportMeetingWord(selectedMeeting.id)}
                    className="bg-slate-800 hover:bg-slate-900 text-white font-medium py-2 px-4 rounded-lg text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> {t.btnExportWord}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportMeetingPdf(selectedMeeting.id)}
                    className="bg-rose-600 hover:bg-rose-700 text-white font-medium py-2 px-4 rounded-lg text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> PDF
                  </button>
                </div>

                {canManageSelectedMeeting && (
                  <button
                    type="button"
                    onClick={handleSaveAllTrackingData}
                    disabled={isSavingAllTracking}
                    className="bg-[#1456F0] hover:bg-[#0F46C8] text-white font-medium py-2 px-5 rounded-lg text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <CheckSquare className="w-4 h-4" />
                    <span>{isSavingAllTracking ? t.btnSavingTracking : t.btnSaveAllTracking}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      <LogoCropModal
        isOpen={showLogoCropModal}
        imageUrl={branding.logoUrl}
        initialTransform={branding.logoTransform}
        lang={lang}
        onClose={() => setShowLogoCropModal(false)}
        onApplyCroppedBlob={handleApplyCroppedLogo}
        onApplyTransformFallback={handleApplyLogoTransformFallback}
      />
    </div>
  );
}
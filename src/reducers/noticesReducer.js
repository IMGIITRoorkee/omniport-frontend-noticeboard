import { default_sort_mode } from '../const'

const initialState = {
    isFetchingNotices: true,
    totalPages: 0,
    importantUnreadCount: 0,
    notices: [],
    showImp: false,
    searchKeyword: null,
    sortMode: default_sort_mode,
    narrowBookmark: false,
    expired: false,
    bannerId: null,
    dateRange: null,
    selectAllActive: false,
    selectedNotices: [],
    mainCategorySlug: false,
    isUploading: false,
    isFetchingNotice: true,
    noticeExists: false,
    page: 1,
    shownListKey: null
}

// Identifies which list (page + filters) the notices on screen belong to
const listKey = state => JSON.stringify([
    String(state.page || 1),
    state.searchKeyword,
    state.sortMode,
    state.showImp,
    state.expired,
    state.narrowBookmark,
    state.mainCategorySlug,
    state.bannerId,
    state.dateRange
])

const noticesReducer = (state = initialState, action) => {
    switch (action.type) {
        case 'FETCH_NOTICES_SUCCESS':
            let newState = {
                ...state,
                searchKeyword: action.payload.searchKeyword,
                sortMode: action.payload.sortMode || default_sort_mode,
                isFetchingNotices: false,
                selectAllActive: false,
                expired: action.payload.expired,
                totalPages: action.payload.totalPages,
                narrowBookmark: action.payload.narrowBookmark,
                bannerId: action.payload.bannerId,
                mainCategorySlug: action.payload.mainCategorySlug,
                dateRange: action.payload.dateRange,
                notices: action.payload.notices,
                importantUnreadCount: action.payload.importantUnreadCount
            }
            newState.shownListKey = listKey(newState)

            return newState

        case 'FETCH_NOTICES_REQUEST':
            let requested = {
                ...state,
                page: action.payload.page,
                searchKeyword: action.payload.searchKeyword,
                sortMode: action.payload.sortMode || default_sort_mode
            }
            // Same list already on screen (e.g. Back from a notice): keep it while it refreshes
            if (state.notices.length && listKey(requested) === state.shownListKey) {
                return requested
            }
            return {
                ...requested,
                isFetchingNotices: true,
                notices: []
            }

        case 'FETCH_NOTICES_FAILURE':
            return {
                ...state,
                isFetchingNotices: false
            }
        case 'FETCH_NOTICE_REQUEST':
            return {
                ...state,
                isFetchingNotice: true,
                noticeId: action.payload.noticeId
            }
        case 'FETCH_NOTICE_SUCCESS':
            return {
                ...state,
                isFetchingNotice: false,
                notice: action.payload.notice,
                noticeExists: action.payload.noticeExists,
                mediaPath: action.payload.notice.mediaPath
            }
        case 'FETCH_NOTICE_FAILURE':
            return {
                ...state,
                isFetchingNotice: false
            }
        case 'MEDIA_PATH':
            return {
                ...state,
                mediaPath: action.payload.mediaPath
            }
        case 'BOOKMARK_NOTICE':
            let noticeIdList = action.payload.noticeIdList
            let notices = Object.assign([], state.notices)

            for (let index = 0; index < noticeIdList.length; index++) {
                for (let i = 0; i < notices.length; i++) {
                    if (notices[i].id === noticeIdList[index]) {
                        notices[i].starred = action.payload.toggle
                    }
                }
            }
            return { 
                ...state,
                notices
            }
        case 'SELECT_NOTICE':
            return {
                ...state,
                selectedNotices: Object.assign([], action.payload.selectedNotices),
                selectAllActive: action.payload.selectAllActive
            }
        case 'READ_NOTICE':
            noticeIdList = action.payload.noticeIdList
            let noticesChanged = Object.assign([], state.notices)

            for (let index = 0; index < noticeIdList.length; index++) {
                for (let i = 0; i < noticesChanged.length; i++) {
                    if (noticesChanged[i].id === noticeIdList[index]) {
                        noticesChanged[i].read = action.payload.toggle
                    }
                }
            }
            return { 
                ...state,
                notices: noticesChanged
            }
        case 'SET_FILTERS':
            return {
                ...state,
                page: action.payload.page,
                dateRange: action.payload.date,
                searchKeyword: action.payload.searchKeyword,
                sortMode: action.payload.sortMode || default_sort_mode,
                showImp: action.payload.showImp,
                expired: action.payload.expired,
                narrowBookmark: action.payload.narrowBookmark,
                mainCategorySlug: action.payload.mainCategorySlug,
                bannerId: action.payload.bannerId
            }
        case 'UPLOAD_NOTICE_FAILURE':
            return {
                ...state,
                isUploading: false,
                error: action.payload
            }
        case 'UPLOAD_NOTICE_SUCCESS':
            return {
                ...state,
                isUploading: false
            }
        case 'UPLOAD_NOTICE_REQUEST':
            return {
                ...state,
                isUploading: true
            }

        case 'EDIT_NOTICE_FAILURE':
            return {
                ...state,
                isUploading: false,
                error: action.payload
            }
        case 'EDIT_NOTICE_SUCCESS':
            return {
                ...state,
                isUploading: false
            }
        case 'EDIT_NOTICE_REQUEST':
            return {
                ...state,
                isUploading: true
            }
        case 'DELETE_NOTICE_SUCCESS':
            let newNotices = state.notices.filter(
                notice => notice.id !== action.payload.id
            )
            return {
                ...state,
                notices: newNotices
            }

        case 'DELETE_NOTICE_REQUEST':
            return {
                ...state
            }

        case 'DELETE_NOTICE_FAILURE':
            return {
                ...state
            }
        default:
            return state;
    }
}

export default noticesReducer

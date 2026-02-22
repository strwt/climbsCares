# TODO - User Tasks Implementation

## Task List

- [x] Fix users editing their own accomplishments
  - [x] Update `app/accomplishments/edit/[id]/page.tsx` to verify current user is creator
  - **Status:** Already implemented - authorization checks in edit page, event card, and detail page
  
- [ ] Add hide/unhide eye icon for password fields
  - [ ] Update `app/login/page.tsx` - add eye icon toggle
  - [ ] Update `app/register/page.tsx` - add eye icon toggle
  
- [ ] Create forgot password page
  - [ ] Create `app/forgot-password/page.tsx`
  - [ ] Add link from login page to forgot password page

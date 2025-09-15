import { Outlet } from "react-router-dom"
import { UnifiedInbox } from "@/components/email/unified-inbox"

// Wrapper for React Router
function UnifiedInboxLayout() {
  return (
    <UnifiedInbox>
      <Outlet />
    </UnifiedInbox>
  )
}
export default UnifiedInboxLayout
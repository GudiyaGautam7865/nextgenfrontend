"use client"

import { useState } from "react"
import { EmailList } from "@/components/email/email-list"

import { AdvancedSearch } from "@/components/search/advanced-search"
import { SmartFolders } from "@/components/organization/smart-folders"
import { EmailActions } from "@/components/organization/email-actions"
import { Button } from "@/components/ui/button"
import { Search, Folder } from "lucide-react"
import { useEmail } from "@/contexts/email-context"
import { Link } from "react-router-dom"

export function UnifiedInbox({children}: {children?: React.ReactNode}) {
  const { state } = useEmail()
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false)
  const [showSmartFolders, setShowSmartFolders] = useState(false)
  const [selectedEmails, setSelectedEmails] = useState<string[]>([])

  const handleSearch = (query: string, filters: any[]) => {
    console.log("[v0] Advanced search:", { query, filters })
    // Implement search logic here
    setShowAdvancedSearch(false)
  }

  const handleEmailAction = (action: string, emailIds: string[], data?: any) => {
    console.log("[v0] Email action:", { action, emailIds, data })
    // Implement email actions here
  }

  return (
    <div className="h-full flex flex-col">
      <div className="border-b p-2 space-y-2">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}>
            <Search className="h-4 w-4 mr-2" />
            Advanced Search
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowSmartFolders(!showSmartFolders)}>
            <Link to="/smart-folders" className="flex items-center">
            <Folder className="h-4 w-4 mr-2" />
            Smart Folders
            </Link>
          </Button>
        </div>
</div>
       

       {showAdvancedSearch && (
        <div className="border-b p-4">
          <AdvancedSearch onSearch={handleSearch} onClose={() => setShowAdvancedSearch(false)} />
        </div>
      )}

    {/*  {showSmartFolders && (
        <div className="border-b p-4  overflow-y-auto">
          <SmartFolders />
        </div>
      )} */}

      
        {children}
       
     
    </div>
  )
}

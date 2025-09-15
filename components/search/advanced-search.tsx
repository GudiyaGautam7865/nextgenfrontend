"use client"

import { useState } from "react"
import { Search, Calendar, User, Tag, X, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

interface SearchFilter {
  type: "from" | "to" | "subject" | "body" | "date" | "has" | "label" | "folder"
  value: string
  operator?: "contains" | "equals" | "before" | "after" | "between"
}

interface AdvancedSearchProps {
  onSearch: (query: string, filters: SearchFilter[]) => void
  onClose: () => void
}

export function AdvancedSearch({ onSearch, onClose }: AdvancedSearchProps) {
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<SearchFilter[]>([])
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>()

  const addFilter = (type: SearchFilter["type"], value: string, operator?: SearchFilter["operator"]) => {
    if (!value.trim()) return

    const newFilter: SearchFilter = { type, value, operator }
    setFilters([...filters, newFilter])
  }

  const removeFilter = (index: number) => {
    setFilters(filters.filter((_, i) => i !== index))
  }

  const handleSearch = () => {
    onSearch(query, filters)
  }

  const savedSearches = [
    { name: "Unread Important", query: "is:unread is:important" },
    { name: "This Week", query: "newer_than:7d" },
    { name: "Has Attachments", query: "has:attachment" },
    { name: "From Team", query: "from:team@company.com" },
  ]

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Advanced Search
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Search Input */}
        <div className="flex gap-2">
          <Input
            placeholder="Search emails..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1"
          />
          <Button onClick={handleSearch} className="bg-red-600 hover:bg-red-700">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>

        {/* Active Filters */}
        {filters.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {filters.map((filter, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                {filter.type}: {filter.value}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => removeFilter(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        )}

        {/* Filter Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* From Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <User className="h-4 w-4" />
              From
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="sender@email.com"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    addFilter("from", e.currentTarget.value)
                    e.currentTarget.value = ""
                  }
                }}
              />
            </div>
          </div>

          {/* Subject Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Subject</label>
            <Input
              placeholder="Subject contains..."
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addFilter("subject", e.currentTarget.value, "contains")
                  e.currentTarget.value = ""
                }
              }}
            />
          </div>

          {/* Date Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Date
            </label>
            <div className="flex gap-2">
              <Select onValueChange={(value) => addFilter("date", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="yesterday">Yesterday</SelectItem>
                  <SelectItem value="this_week">This Week</SelectItem>
                  <SelectItem value="last_week">Last Week</SelectItem>
                  <SelectItem value="this_month">This Month</SelectItem>
                  <SelectItem value="last_month">Last Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Has Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Has</label>
            <Select onValueChange={(value) => addFilter("has", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="attachment">Attachments</SelectItem>
                <SelectItem value="image">Images</SelectItem>
                <SelectItem value="document">Documents</SelectItem>
                <SelectItem value="link">Links</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Label Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Label
            </label>
            <Select onValueChange={(value) => addFilter("label", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select label" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="important">Important</SelectItem>
                <SelectItem value="work">Work</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="follow-up">Follow Up</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Folder Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Folder</label>
            <Select onValueChange={(value) => addFilter("folder", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="inbox">Inbox</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="drafts">Drafts</SelectItem>
                <SelectItem value="archive">Archive</SelectItem>
                <SelectItem value="spam">Spam</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator />

        {/* Saved Searches */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium flex items-center gap-2">
            <Star className="h-4 w-4" />
            Saved Searches
          </h3>
          <div className="flex flex-wrap gap-2">
            {savedSearches.map((search, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuery(search.query)
                  handleSearch()
                }}
              >
                {search.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex justify-between items-center pt-4 border-t">
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              Save Search
            </Button>
            <Button variant="outline" size="sm">
              Clear All
            </Button>
          </div>
          <div className="text-xs text-muted-foreground">
            Use operators like "from:", "subject:", "has:" for precise searches
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

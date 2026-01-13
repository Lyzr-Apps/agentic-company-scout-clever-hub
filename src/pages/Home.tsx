import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Search,
  Download,
  Building2,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  Mail,
  Phone,
  User,
  Globe
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// Agent ID from test results
const RESEARCH_COORDINATOR_AGENT_ID = "6965defbc77a63c0bd4b5223"

// TypeScript interfaces from ACTUAL test response structure
interface Contact {
  name: string
  title: string
  email: string
  phone: string
  linkedin_url: string
}

interface CompanyWithContacts {
  company_name: string
  description: string
  website: string
  industry?: string
  contacts: Contact[]
  contact_count: number
}

interface ResearchResult {
  input_company: string
  industry: string
  discovery_summary: string
  companies_with_contacts: CompanyWithContacts[]
  total_companies: number
  total_contacts: number
  excel_ready: boolean
  workflow_summary: string
}

// Loading stages for progress indicator
type LoadingStage = 'discovering' | 'enriching' | 'finalizing'

// Header component
function Header() {
  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="h-8 w-8 text-white" />
            <h1 className="text-2xl font-bold text-white">CompetitorFinder</h1>
          </div>
          <Badge variant="outline" className="bg-white/10 text-white border-white/20">
            AI-Powered Research
          </Badge>
        </div>
      </div>
    </header>
  )
}

// Empty state component
function EmptyState({ onExampleClick }: { onExampleClick: (company: string) => void }) {
  const examples = ['Stripe', 'Salesforce', 'HubSpot', 'Slack', 'Notion']

  return (
    <div className="text-center py-12">
      <div className="mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
          <Search className="h-8 w-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Discover Your Competition
        </h2>
        <p className="text-gray-600 max-w-md mx-auto">
          Enter any company name to find similar companies in the same industry, complete with contact information for key decision makers.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <span className="text-sm text-gray-500">Try examples:</span>
        {examples.map((company) => (
          <Button
            key={company}
            variant="outline"
            size="sm"
            onClick={() => onExampleClick(company)}
            className="text-blue-600 hover:bg-blue-50"
          >
            {company}
          </Button>
        ))}
      </div>
    </div>
  )
}

// Loading skeleton component
function LoadingSkeleton({ stage }: { stage: LoadingStage }) {
  const stageText = {
    discovering: 'Discovering similar companies...',
    enriching: 'Enriching contact information...',
    finalizing: 'Finalizing results...'
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-3 py-6">
        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
        <p className="text-gray-600 font-medium">{stageText[stage]}</p>
      </div>

      <div className="space-y-3">
        <Skeleton className="h-12 w-full" />
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    </div>
  )
}

// Company row component with expandable contacts
function CompanyRow({ company, index }: { company: CompanyWithContacts; index: number }) {
  const [isOpen, setIsOpen] = useState(false)
  const hasContacts = company.contacts && company.contacts.length > 0

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <TableRow className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
        <TableCell className="font-medium">{company.company_name}</TableCell>
        <TableCell>
          <Badge variant="secondary" className="bg-blue-100 text-blue-700">
            {company.industry || 'N/A'}
          </Badge>
        </TableCell>
        <TableCell>
          <a
            href={company.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline inline-flex items-center gap-1"
          >
            <Globe className="h-3 w-3" />
            {company.website.replace(/^https?:\/\/(www\.)?/, '')}
            <ExternalLink className="h-3 w-3" />
          </a>
        </TableCell>
        <TableCell className="max-w-md">
          <p className="text-sm text-gray-600 line-clamp-2">{company.description}</p>
        </TableCell>
        <TableCell>
          {hasContacts ? (
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                {company.contact_count} {company.contact_count === 1 ? 'Contact' : 'Contacts'}
                {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
          ) : (
            <span className="text-sm text-gray-400">No contacts</span>
          )}
        </TableCell>
      </TableRow>

      {hasContacts && (
        <TableRow>
          <TableCell colSpan={5} className="p-0 border-t-0">
            <CollapsibleContent>
              <div className="bg-blue-50/50 p-4 border-t border-blue-100">
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Key Contacts at {company.company_name}
                </h4>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {company.contacts.map((contact, idx) => (
                    <Card key={idx} className="bg-white">
                      <CardContent className="p-4 space-y-2">
                        <div>
                          <p className="font-semibold text-gray-900">{contact.name}</p>
                          <p className="text-sm text-gray-600">{contact.title}</p>
                        </div>
                        <div className="space-y-1 text-sm">
                          {contact.email && (
                            <a
                              href={`mailto:${contact.email}`}
                              className="flex items-center gap-2 text-blue-600 hover:underline"
                            >
                              <Mail className="h-3 w-3" />
                              {contact.email}
                            </a>
                          )}
                          {contact.phone && (
                            <a
                              href={`tel:${contact.phone}`}
                              className="flex items-center gap-2 text-blue-600 hover:underline"
                            >
                              <Phone className="h-3 w-3" />
                              {contact.phone}
                            </a>
                          )}
                          {contact.linkedin_url && (
                            <a
                              href={contact.linkedin_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-blue-600 hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              LinkedIn Profile
                            </a>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </CollapsibleContent>
          </TableCell>
        </TableRow>
      )}
    </Collapsible>
  )
}

// Main page component
export default function Home() {
  const [companyInput, setCompanyInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState<LoadingStage>('discovering')
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async (searchTerm?: string) => {
    const searchValue = searchTerm || companyInput

    if (!searchValue.trim()) return

    setLoading(true)
    setLoadingStage('discovering')
    setError(null)
    setResponse(null)

    try {
      // Simulate stage progression
      setTimeout(() => setLoadingStage('enriching'), 2000)
      setTimeout(() => setLoadingStage('finalizing'), 4000)

      const result = await callAIAgent(
        `Find similar companies and contacts for ${searchValue}`,
        RESEARCH_COORDINATOR_AGENT_ID
      )

      if (result.success && result.response.status === 'success') {
        setResponse(result.response)
      } else {
        setError(result.response.message || result.error || 'Failed to fetch results')
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleExampleClick = (company: string) => {
    setCompanyInput(company)
    handleSearch(company)
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleExportCSV = () => {
    if (!response?.result) return

    const result = response.result as ResearchResult
    const rows: string[][] = []

    // Header row
    rows.push(['Company Name', 'Industry', 'Website', 'Description', 'Contact Name', 'Contact Title', 'Contact Email', 'Contact Phone', 'LinkedIn URL'])

    // Data rows
    result.companies_with_contacts.forEach((company) => {
      if (company.contacts && company.contacts.length > 0) {
        company.contacts.forEach((contact) => {
          rows.push([
            company.company_name,
            company.industry || result.industry,
            company.website,
            company.description,
            contact.name || '',
            contact.title || '',
            contact.email || '',
            contact.phone || '',
            contact.linkedin_url || ''
          ])
        })
      } else {
        // Company without contacts
        rows.push([
          company.company_name,
          company.industry || result.industry,
          company.website,
          company.description,
          '',
          '',
          '',
          '',
          ''
        ])
      }
    })

    // Convert to CSV
    const csvContent = rows
      .map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n')

    // Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${result.input_company}_competitors_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const result = response?.result as ResearchResult | undefined

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Card */}
        <Card className="mb-8 shadow-lg border-blue-100">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900">Search for Competitors</CardTitle>
            <CardDescription>
              Enter a company name to discover similar companies and their key contacts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Input
                type="text"
                placeholder="Enter company name (e.g., Stripe)"
                value={companyInput}
                onChange={(e) => setCompanyInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="text-lg h-12"
              />
              <Button
                onClick={() => handleSearch()}
                disabled={loading || !companyInput.trim()}
                className="bg-blue-600 hover:bg-blue-700 h-12 px-8"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Search
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <Alert variant="destructive" className="mb-8">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSearch()}
                className="ml-4"
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {loading && <LoadingSkeleton stage={loadingStage} />}

        {/* Empty State */}
        {!loading && !response && !error && (
          <EmptyState onExampleClick={handleExampleClick} />
        )}

        {/* Results */}
        {!loading && result && (
          <div className="space-y-6">
            {/* Summary Card */}
            <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">
                      {result.input_company}
                    </h3>
                    <p className="text-blue-100 mb-4">{result.industry}</p>
                    <p className="text-white/90">{result.discovery_summary}</p>
                  </div>
                  <CheckCircle className="h-12 w-12 text-green-300" />
                </div>
                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-blue-500/30">
                  <div>
                    <p className="text-blue-200 text-sm">Companies Found</p>
                    <p className="text-3xl font-bold">{result.total_companies}</p>
                  </div>
                  <div>
                    <p className="text-blue-200 text-sm">Total Contacts</p>
                    <p className="text-3xl font-bold">{result.total_contacts}</p>
                  </div>
                  <div>
                    <p className="text-blue-200 text-sm">Export Ready</p>
                    <p className="text-3xl font-bold">{result.excel_ready ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Export Button */}
            <div className="flex justify-end">
              <Button
                onClick={handleExportCSV}
                variant="outline"
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Download CSV
              </Button>
            </div>

            {/* Results Table */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Company Results</CardTitle>
                <CardDescription>
                  Click on a company to view contact details
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="font-semibold">Company Name</TableHead>
                        <TableHead className="font-semibold">Industry</TableHead>
                        <TableHead className="font-semibold">Website</TableHead>
                        <TableHead className="font-semibold">Description</TableHead>
                        <TableHead className="font-semibold">Key Contacts</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.companies_with_contacts.map((company, index) => (
                        <CompanyRow
                          key={`${company.company_name}-${index}`}
                          company={company}
                          index={index}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Workflow Summary */}
            {result.workflow_summary && (
              <Alert className="bg-blue-50 border-blue-200">
                <AlertDescription className="text-gray-700">
                  {result.workflow_summary}
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

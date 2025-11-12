"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin } from "lucide-react"

interface Airport {
  code: string
  name: string
  city: string
}

interface SearchParams {
  from: string
  to: string
  date: string
}

export function FlightSearch({ onSearch }: { onSearch?: (params: SearchParams) => void }) {
  const [airports, setAirports] = useState<Airport[]>([])
  const [from, setFrom] = useState("BOM")
  const [to, setTo] = useState("DEL")
  const [date, setDate] = useState("2025-11-25")
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAirports()
  }, [])

  async function fetchAirports() {
    try {
      const res = await fetch("/api/airports")
      const data = await res.json()
      setAirports(data)
    } catch (error) {
      console.error("Failed to fetch airports:", error)
      setError("Failed to load airports")
    }
  }

  function handleSearch() {
    if (from === to) {
      setError("Departure and arrival airports must be different")
      return
    }

    setError(null)
    setIsSearching(true)

    if (onSearch) {
      onSearch({ from, to, date })
    }

    setTimeout(() => setIsSearching(false), 300)
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 md:p-8 shadow-sm">
      <h2 className="text-2xl font-bold text-foreground mb-6">Search Flights</h2>

      {error && (
        <div className="mb-6 p-4 bg-destructive/10 border border-destructive rounded-md text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {/* From */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            From
          </label>
          <select
            value={from}
            onChange={(e) => {
              setFrom(e.target.value)
              setError(null)
            }}
            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {airports.map((airport) => (
              <option key={airport.code} value={airport.code}>
                {airport.code} - {airport.city}
              </option>
            ))}
          </select>
        </div>

        {/* To */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            To
          </label>
          <select
            value={to}
            onChange={(e) => {
              setTo(e.target.value)
              setError(null)
            }}
            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {airports.map((airport) => (
              <option key={airport.code} value={airport.code}>
                {airport.code} - {airport.city}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              setError(null)
            }}
            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Search Button */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-transparent">Search</label>
          <Button
            onClick={handleSearch}
            disabled={isSearching}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isSearching ? "Searching..." : "Search Flights"}
          </Button>
        </div>
      </div>
    </div>
  )
}

function getTodayDate(): string {
  const today = new Date()
  return today.toISOString().split("T")[0]
}

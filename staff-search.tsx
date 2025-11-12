"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Search } from "lucide-react"

interface Flight {
  id: string
  flightNumber: string
  departureTime: string
  arrivalTime: string
  aircraft: { model: string; capacity: number }
  crew: Array<{ id: string; name: string; role: string }>
  fromAirport: { code: string; name: string }
  toAirport: { code: string; name: string }
}

export function StaffSearch() {
  const [flights, setFlights] = useState<Flight[]>([])
  const [searchFlightNumber, setSearchFlightNumber] = useState("")
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadAllFlights()
  }, [])

  async function loadAllFlights() {
    try {
      setIsLoading(true)
      const routes = [
        { from: "BOM", to: "DEL" },
        { from: "DEL", to: "BOM" },
        { from: "BOM", to: "BLR" },
        { from: "BLR", to: "BOM" },
        { from: "DEL", to: "BLR" },
        { from: "BLR", to: "DEL" },
      ]

      const allFlights: Flight[] = []
      const dateToCheck = "2025-11-25"

      for (const route of routes) {
        try {
          const res = await fetch(`/api/flights?from=${route.from}&to=${route.to}&date=${dateToCheck}`)
          if (res.ok) {
            const data = await res.json()
            allFlights.push(...data)
          }
        } catch (err) {
          console.error(`Failed to fetch flights for ${route.from} to ${route.to}:`, err)
        }
      }

      // Also check next day
      const nextDay = "2025-11-26"
      for (const route of routes) {
        try {
          const res = await fetch(`/api/flights?from=${route.from}&to=${route.to}&date=${nextDay}`)
          if (res.ok) {
            const data = await res.json()
            allFlights.push(...data)
          }
        } catch (err) {
          console.error(`Failed to fetch flights for ${route.from} to ${route.to}:`, err)
        }
      }

      const uniqueFlights = Array.from(new Map(allFlights.map((flight) => [flight.id, flight])).values())
      setFlights(uniqueFlights)
    } catch (error) {
      console.error("Failed to load flights:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredFlights = searchFlightNumber
    ? flights.filter((flight) => flight.flightNumber.toUpperCase().includes(searchFlightNumber.toUpperCase()))
    : flights

  const formatTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  return (
    <div className="space-y-8">
      {/* Search Box */}
      <div className="bg-card border border-border rounded-lg p-6 md:p-8">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">Search Flights</h2>
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={searchFlightNumber}
                onChange={(e) => setSearchFlightNumber(e.target.value)}
                placeholder="Enter flight number (e.g., AI101)"
                className="w-full px-4 py-3 border border-border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <Button
              onClick={loadAllFlights}
              className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading flights...</div>
      ) : filteredFlights.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No flights found. Try searching with a different flight number.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFlights.map((flight) => (
            <button
              key={flight.id}
              onClick={() => setSelectedFlight(flight)}
              className="w-full text-left bg-card border border-border rounded-lg p-6 hover:shadow-md hover:border-primary transition-all"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Flight Number</p>
                  <p className="text-lg font-bold text-foreground">{flight.flightNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Route</p>
                  <p className="text-lg font-bold text-foreground">
                    {flight.fromAirport.code} → {flight.toAirport.code}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Departure</p>
                  <p className="text-lg font-bold text-foreground">{formatTime(flight.departureTime)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Aircraft</p>
                  <p className="text-lg font-bold text-foreground">{flight.aircraft.model}</p>
                </div>
              </div>
              <p className="text-sm text-primary font-semibold">Click to view crew details →</p>
            </button>
          ))}
        </div>
      )}

      {/* Flight Details Modal */}
      {selectedFlight && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 flex items-center justify-between p-6 border-b border-border bg-card">
              <h2 className="text-xl font-bold text-foreground">Flight Crew Details</h2>
              <button onClick={() => setSelectedFlight(null)} className="text-foreground hover:bg-muted p-2 rounded-md">
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Flight Info Header */}
              <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Flight Number</p>
                    <p className="text-2xl font-bold text-foreground">{selectedFlight.flightNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Route</p>
                    <p className="text-xl font-bold text-foreground">
                      {selectedFlight.fromAirport.code} → {selectedFlight.toAirport.code}
                    </p>
                  </div>
                </div>
              </div>

              {/* Flight Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Departure Time</p>
                  <p className="text-xl font-bold text-foreground">{formatTime(selectedFlight.departureTime)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Arrival Time</p>
                  <p className="text-xl font-bold text-foreground">{formatTime(selectedFlight.arrivalTime)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Aircraft Model</p>
                  <p className="text-lg font-bold text-foreground">{selectedFlight.aircraft.model}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Capacity</p>
                  <p className="text-lg font-bold text-foreground">{selectedFlight.aircraft.capacity} passengers</p>
                </div>
              </div>

              {/* Crew Information */}
              <div className="border-t border-border pt-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Assigned Crew Members</h3>

                {selectedFlight.crew && selectedFlight.crew.length > 0 ? (
                  <div className="space-y-3">
                    {selectedFlight.crew.map((member) => (
                      <div key={member.id} className="bg-muted rounded-lg p-4 flex items-start gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 flex-shrink-0">
                          <span className="text-sm font-bold text-primary">{member.name.charAt(0)}</span>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">{member.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary">
                              {member.role}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No crew information available</p>
                )}
              </div>

              {/* Close Button */}
              <Button
                onClick={() => setSelectedFlight(null)}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

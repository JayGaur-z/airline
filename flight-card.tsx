"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Clock, Users, Plane } from "lucide-react"
import { FlightDetailsModal } from "./flight-details-modal"
import { BookingModal } from "./booking-modal"

interface Flight {
  id: string
  flightNumber: string
  departureTime: string
  arrivalTime: string
  aircraft: { model: string; capacity: number }
  crew: Array<{ id: string; name: string; role: string }>
  fromAirport: { code: string; name: string }
  toAirport: { code: string; name: string }
  price: number
  seatsAvailable: number
}

interface SearchParams {
  from: string
  to: string
  date: string
}

export function FlightCard({ searchParams }: { searchParams?: SearchParams }) {
  const [flights, setFlights] = useState<Flight[]>([])
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null)
  const [bookingFlight, setBookingFlight] = useState<Flight | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (searchParams) {
      fetchFlights(searchParams.from, searchParams.to, searchParams.date)
    } else {
      fetchFlights("BOM", "DEL", getTodayDate())
    }
  }, [searchParams])

  async function fetchFlights(from: string, to: string, date: string) {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/flights?from=${from}&to=${to}&date=${date}`)
      const data = await res.json()
      setFlights(data)
    } catch (error) {
      console.error("Failed to fetch flights:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  const calculateDuration = (departure: string, arrival: string) => {
    const diff = new Date(arrival).getTime() - new Date(departure).getTime()
    const hours = Math.floor(diff / 3600000)
    const minutes = Math.floor((diff % 3600000) / 60000)
    return `${hours}h ${minutes}m`
  }

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading flights...</div>
  }

  if (flights.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No flights found for this route and date.</div>
  }

  return (
    <>
      <div className="space-y-4">
        {flights.map((flight) => (
          <div
            key={flight.id}
            className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              {/* Flight Number and Route */}
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Plane className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{flight.flightNumber}</p>
                  <p className="text-sm text-muted-foreground">
                    {flight.fromAirport.code} → {flight.toAirport.code}
                  </p>
                </div>
              </div>

              {/* Departure and Arrival */}
              <div className="space-y-1">
                <p className="text-2xl font-bold text-foreground">{formatTime(flight.departureTime)}</p>
                <p className="text-sm text-muted-foreground">Departure</p>
              </div>

              <div className="space-y-1">
                <p className="text-2xl font-bold text-foreground">{formatTime(flight.arrivalTime)}</p>
                <p className="text-sm text-muted-foreground">Arrival</p>
              </div>

              {/* Duration and Seats */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-foreground">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>{calculateDuration(flight.departureTime, flight.arrivalTime)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  <span>{flight.seatsAvailable} seats available</span>
                </div>
              </div>
            </div>

            {/* Price and Actions */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-4 border-t border-border">
              <div>
                <p className="text-sm text-muted-foreground">Price per ticket</p>
                <p className="text-2xl font-bold text-accent">₹{flight.price.toLocaleString()}</p>
              </div>

              <div className="flex gap-3 w-full md:w-auto">
                <Button variant="outline" onClick={() => setSelectedFlight(flight)} className="flex-1 md:flex-none">
                  View Details
                </Button>
                <Button
                  onClick={() => setBookingFlight(flight)}
                  className="flex-1 md:flex-none bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={flight.seatsAvailable === 0}
                >
                  Book Now
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedFlight && <FlightDetailsModal flight={selectedFlight} onClose={() => setSelectedFlight(null)} />}
      {bookingFlight && <BookingModal flight={bookingFlight} onClose={() => setBookingFlight(null)} />}
    </>
  )
}

function getTodayDate(): string {
  const today = new Date()
  return today.toISOString().split("T")[0]
}

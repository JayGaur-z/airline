"use client"
import { Button } from "@/components/ui/button"
import { X, Plane, Users, Clock } from "lucide-react"

interface FlightDetailsModalProps {
  flight: any
  onClose: () => void
}

export function FlightDetailsModal({ flight, onClose }: FlightDetailsModalProps) {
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

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-border bg-card">
          <h2 className="text-xl font-bold text-foreground">Flight Details</h2>
          <button onClick={onClose} className="rounded-md text-foreground hover:bg-muted p-2">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Flight Header */}
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Flight Number</p>
                <p className="text-2xl font-bold text-foreground">{flight.flightNumber}</p>
              </div>
              <Plane className="h-8 w-8 text-primary" />
            </div>
            <p className="text-foreground">
              <span className="font-semibold">{flight.fromAirport.code}</span> →{" "}
              <span className="font-semibold">{flight.toAirport.code}</span>
            </p>
          </div>

          {/* Time Information */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{formatTime(flight.departureTime)}</p>
              <p className="text-sm text-muted-foreground mt-1">Departure</p>
              <p className="text-xs text-muted-foreground mt-2">
                {new Date(flight.departureTime).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center justify-center">
              <div className="text-center">
                <Clock className="h-5 w-5 text-primary mx-auto mb-2" />
                <p className="text-sm font-semibold text-foreground">
                  {calculateDuration(flight.departureTime, flight.arrivalTime)}
                </p>
              </div>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{formatTime(flight.arrivalTime)}</p>
              <p className="text-sm text-muted-foreground mt-1">Arrival</p>
              <p className="text-xs text-muted-foreground mt-2">{new Date(flight.arrivalTime).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Aircraft Information */}
          <div className="border-t border-border pt-6">
            <h3 className="font-semibold text-foreground mb-4">Aircraft Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Aircraft Model</p>
                <p className="font-semibold text-foreground">{flight.aircraft.model}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Capacity</p>
                <p className="font-semibold text-foreground">{flight.aircraft.capacity} passengers</p>
              </div>
            </div>
          </div>

          {/* Crew Information */}
          <div className="border-t border-border pt-6">
            <h3 className="font-semibold text-foreground mb-4">Assigned Crew</h3>
            <div className="space-y-3">
              {flight.crew && flight.crew.length > 0 ? (
                flight.crew.map((member: any) => (
                  <div key={member.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{member.name}</p>
                      <p className="text-sm text-muted-foreground">{member.role}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">No crew information available</p>
              )}
            </div>
          </div>

          {/* Price and Availability */}
          <div className="border-t border-border pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Price per Ticket</p>
                <p className="text-2xl font-bold text-accent">₹{flight.price.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Available Seats</p>
                <p className="text-2xl font-bold text-primary">{flight.seatsAvailable}</p>
              </div>
            </div>
          </div>

          {/* Close Button */}
          <Button onClick={onClose} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}

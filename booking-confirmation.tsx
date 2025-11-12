"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Check, Download, Home } from "lucide-react"
import Link from "next/link"

interface BookingConfirmationProps {
  bookingId: string
  onClose: () => void
}

interface BookingDetails {
  id: string
  flight: any
  passenger: any
  seatNumber: string
  total: number
  bookingDate: string
}

export function BookingConfirmation({ bookingId, onClose }: BookingConfirmationProps) {
  const [booking, setBooking] = useState<BookingDetails | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchBookingDetails()
  }, [bookingId])

  async function fetchBookingDetails() {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`)
      if (!res.ok) throw new Error("Failed to fetch booking")
      const data = await res.json()
      setBooking(data)
    } catch (error) {
      console.error("Error fetching booking:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const downloadTicket = () => {
    if (!booking) return

    // Create ticket content
    const ticketContent = `
╔════════════════════════════════════════════════════════════════╗
║                        SKYBOOK E-TICKET                        ║
╚════════════════════════════════════════════════════════════════╝

BOOKING REFERENCE: ${booking.id}
Booking Date: ${new Date(booking.bookingDate).toLocaleDateString()}

──────────────────────────────────────────────────────────────────

PASSENGER INFORMATION
──────────────────────────────────────────────────────────────────
Name: ${booking.passenger.name}
Passport: ${booking.passenger.passportNumber}
Email: ${booking.passenger.email}
Phone: ${booking.passenger.phone}

──────────────────────────────────────────────────────────────────

FLIGHT DETAILS
──────────────────────────────────────────────────────────────────
Flight Number: ${booking.flight.flightNumber}
Route: ${booking.flight.fromAirport.code} → ${booking.flight.toAirport.code}
From: ${booking.flight.fromAirport.name}
To: ${booking.flight.toAirport.name}

Departure: ${new Date(booking.flight.departureTime).toLocaleString()}
Arrival: ${new Date(booking.flight.arrivalTime).toLocaleString()}
Aircraft: ${booking.flight.aircraft.model}
Seat: ${booking.seatNumber}

──────────────────────────────────────────────────────────────────

PRICE
──────────────────────────────────────────────────────────────────
Total Amount: ₹${booking.total.toLocaleString()}

──────────────────────────────────────────────────────────────────

IMPORTANT INFORMATION
- Please arrive at least 2 hours before departure
- Carry valid passport and travel documents
- Check-in opens 24 hours before departure
- This is your official booking confirmation

Thank you for flying with SkyBook!

Generated: ${new Date().toLocaleString()}
    `

    // Create blob and download
    const element = document.createElement("a")
    const file = new Blob([ticketContent], { type: "text/plain" })
    element.href = URL.createObjectURL(file)
    element.download = `SkyBook_Ticket_${booking.id}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-card rounded-lg p-8 text-center">
          <p className="text-foreground">Loading booking details...</p>
        </div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-card rounded-lg p-8 text-center max-w-md">
          <p className="text-foreground mb-4">Failed to load booking details</p>
          <Button onClick={onClose} className="w-full bg-primary hover:bg-primary/90">
            Close
          </Button>
        </div>
      </div>
    )
  }

  const formatTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Success Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-8 text-center text-white">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 mx-auto mb-4">
            <Check className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
          <p className="opacity-90">Your flight booking has been successfully completed</p>
        </div>

        {/* Booking Details */}
        <div className="p-8 space-y-6">
          {/* Booking ID */}
          <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-1">Booking Reference</p>
            <p className="text-3xl font-bold text-primary">{booking.id}</p>
            <p className="text-sm text-muted-foreground mt-2">Please save this reference number for your records</p>
          </div>

          {/* Passenger & Flight Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3 pb-6 border-b md:border-b-0 md:border-r md:pr-6 border-border">
              <div>
                <p className="text-sm text-muted-foreground">Passenger Name</p>
                <p className="font-semibold text-foreground">{booking.passenger.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Passport Number</p>
                <p className="font-semibold text-foreground">{booking.passenger.passportNumber}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-semibold text-foreground">{booking.passenger.email}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Flight Number</p>
                <p className="font-semibold text-foreground">{booking.flight.flightNumber}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Seat Number</p>
                <p className="text-xl font-bold text-accent">{booking.seatNumber}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Booking Date</p>
                <p className="font-semibold text-foreground">{new Date(booking.bookingDate).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Flight Details */}
          <div className="border-t border-border pt-6">
            <h3 className="font-semibold text-foreground mb-4">Flight Details</h3>
            <div className="bg-muted rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Departure</p>
                  <p className="text-lg font-bold text-foreground">{formatTime(booking.flight.departureTime)}</p>
                  <p className="text-sm text-muted-foreground">{booking.flight.fromAirport.code}</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl">→</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Arrival</p>
                  <p className="text-lg font-bold text-foreground">{formatTime(booking.flight.arrivalTime)}</p>
                  <p className="text-sm text-muted-foreground">{booking.flight.toAirport.code}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Total Amount */}
          <div className="bg-accent/10 rounded-lg p-6 text-center border-2 border-accent/20">
            <p className="text-sm text-muted-foreground mb-1">Total Amount Paid</p>
            <p className="text-4xl font-bold text-accent">₹{booking.total.toLocaleString()}</p>
          </div>

          {/* Action Buttons */}
          <div className="border-t border-border pt-6 flex flex-col gap-3">
            <Button
              onClick={downloadTicket}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download E-Ticket
            </Button>
            <Link href="/" className="w-full">
              <Button
                variant="outline"
                onClick={onClose}
                className="w-full flex items-center justify-center gap-2 bg-transparent"
              >
                <Home className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

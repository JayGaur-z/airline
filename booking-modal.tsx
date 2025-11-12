"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { BookingConfirmation } from "./booking-confirmation"

interface BookingModalProps {
  flight: any
  onClose: () => void
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\+?[\d\s\-()]{10,}$/
const PASSPORT_REGEX = /^[A-Z0-9]{6,10}$/

export function BookingModal({ flight, onClose }: BookingModalProps) {
  const [step, setStep] = useState<"form" | "confirmation">("form")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookingId, setBookingId] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [passenger, setPassenger] = useState({
    name: "",
    passportNumber: "",
    dateOfBirth: "",
    email: "",
    phone: "",
  })
  const [seatNumber, setSeatNumber] = useState("")

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setPassenger((prev) => ({
      ...prev,
      [name]: value,
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleSeatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSeatNumber(e.target.value)
    if (errors.seatNumber) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors.seatNumber
        return newErrors
      })
    }
  }

  function validateForm(): boolean {
    const newErrors: Record<string, string> = {}

    if (!passenger.name.trim()) {
      newErrors.name = "Full name is required"
    } else if (passenger.name.length < 3) {
      newErrors.name = "Name must be at least 3 characters"
    }

    if (!passenger.passportNumber.trim()) {
      newErrors.passportNumber = "Passport number is required"
    } else if (!PASSPORT_REGEX.test(passenger.passportNumber.toUpperCase())) {
      newErrors.passportNumber = "Invalid passport format (e.g., A1234567)"
    }

    if (passenger.dateOfBirth) {
      const age = new Date().getFullYear() - new Date(passenger.dateOfBirth).getFullYear()
      if (age < 0 || age > 120) {
        newErrors.dateOfBirth = "Please enter a valid date of birth"
      }
    }

    if (!passenger.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!EMAIL_REGEX.test(passenger.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    if (passenger.phone && !PHONE_REGEX.test(passenger.phone)) {
      newErrors.phone = "Please enter a valid phone number"
    }

    if (!seatNumber) {
      newErrors.seatNumber = "Please select a seat"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flightId: flight.id,
          passenger,
          seatNumber,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "Booking failed")
      }

      const data = await res.json()
      setBookingId(data.id)
      setStep("confirmation")
    } catch (error) {
      setErrors({
        submit: error instanceof Error ? error.message : "Failed to complete booking. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (step === "confirmation" && bookingId) {
    return <BookingConfirmation bookingId={bookingId} onClose={onClose} />
  }

  const allSeats = generateSeatOptions(flight.aircraft.capacity)
  const bookedSeats = flight.bookedSeats || []
  const availableSeats = allSeats.filter((seat) => !bookedSeats.includes(seat))

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-border bg-card">
          <h2 className="text-xl font-bold text-foreground">Complete Your Booking</h2>
          <button onClick={onClose} className="rounded-md text-foreground hover:bg-muted p-2">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Flight Summary */}
        <div className="bg-muted p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Flight</p>
              <p className="text-lg font-bold text-foreground">
                {flight.flightNumber} - {flight.fromAirport.code} to {flight.toAirport.code}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Price</p>
              <p className="text-lg font-bold text-accent">₹{flight.price.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Global Error */}
          {errors.submit && (
            <div className="p-4 bg-destructive/10 border border-destructive rounded-md text-sm text-destructive">
              {errors.submit}
            </div>
          )}

          {/* Passenger Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Passenger Information</h3>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Full Name * {errors.name && <span className="text-destructive text-xs">{errors.name}</span>}
              </label>
              <input
                type="text"
                name="name"
                value={passenger.name}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                className={`w-full px-4 py-2 border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 ${
                  errors.name ? "border-destructive focus:ring-destructive" : "border-border focus:ring-primary"
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Passport Number *{" "}
                {errors.passportNumber && <span className="text-destructive text-xs">{errors.passportNumber}</span>}
              </label>
              <input
                type="text"
                name="passportNumber"
                value={passenger.passportNumber}
                onChange={handleInputChange}
                placeholder="e.g., A1234567"
                className={`w-full px-4 py-2 border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 ${
                  errors.passportNumber
                    ? "border-destructive focus:ring-destructive"
                    : "border-border focus:ring-primary"
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Date of Birth{" "}
                {errors.dateOfBirth && <span className="text-destructive text-xs">{errors.dateOfBirth}</span>}
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={passenger.dateOfBirth}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 ${
                  errors.dateOfBirth ? "border-destructive focus:ring-destructive" : "border-border focus:ring-primary"
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email Address * {errors.email && <span className="text-destructive text-xs">{errors.email}</span>}
              </label>
              <input
                type="email"
                name="email"
                value={passenger.email}
                onChange={handleInputChange}
                placeholder="your.email@example.com"
                className={`w-full px-4 py-2 border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 ${
                  errors.email ? "border-destructive focus:ring-destructive" : "border-border focus:ring-primary"
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Phone Number {errors.phone && <span className="text-destructive text-xs">{errors.phone}</span>}
              </label>
              <input
                type="tel"
                name="phone"
                value={passenger.phone}
                onChange={handleInputChange}
                placeholder="+91 9900000000"
                className={`w-full px-4 py-2 border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 ${
                  errors.phone ? "border-destructive focus:ring-destructive" : "border-border focus:ring-primary"
                }`}
              />
            </div>
          </div>

          {/* Seat Selection */}
          <div className="border-t border-border pt-6 space-y-4">
            <h3 className="font-semibold text-foreground">
              Select Seat - {availableSeats.length} Available{" "}
              {errors.seatNumber && <span className="text-destructive text-xs">{errors.seatNumber}</span>}
            </h3>
            <select
              value={seatNumber}
              onChange={handleSeatChange}
              className={`w-full px-4 py-2 border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 ${
                errors.seatNumber ? "border-destructive focus:ring-destructive" : "border-border focus:ring-primary"
              }`}
              required
            >
              <option value="">Choose a seat number...</option>
              {availableSeats.map((seat) => (
                <option key={seat} value={seat}>
                  {seat}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="border-t border-border pt-6 flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isSubmitting ? "Processing..." : "Confirm Booking"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function generateSeatOptions(capacity: number): string[] {
  const seats: string[] = []
  const rows = Math.ceil(capacity / 6)
  const cols = ["A", "B", "C", "D", "E", "F"]

  for (let row = 1; row <= rows; row++) {
    for (let col = 0; col < Math.min(6, capacity - (row - 1) * 6); col++) {
      seats.push(`${row}${cols[col]}`)
    }
  }

  return seats.slice(0, capacity)
}

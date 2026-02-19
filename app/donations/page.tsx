"use client"

import { useState } from "react"
import { useApp } from "@/lib/app-context"
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Heart, CheckCircle, Wallet, Building2, Globe, CreditCard, Smartphone } from "lucide-react"

const PAYMENT_ICONS: Record<string, typeof Wallet> = {
  gcash: Smartphone,
  maya: Smartphone,
  "local-bank": Building2,
  "international-bank": Globe,
  "credit-debit": CreditCard,
}

const SUGGESTED_AMOUNTS = [500, 1000, 2500, 5000, 10000]

export default function DonationsPage() {
  const { createDonation } = useApp()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [amount, setAmount] = useState("")
  const [message, setMessage] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">("")
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !email || !amount || !paymentMethod) return
    createDonation({
      name,
      email,
      amount: parseFloat(amount),
      message: message || undefined,
      paymentMethod: paymentMethod as PaymentMethod,
    })
    setSubmitted(true)
  }

  function handleReset() {
    setName("")
    setEmail("")
    setAmount("")
    setMessage("")
    setPaymentMethod("")
    setSubmitted(false)
  }

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardContent className="flex flex-col items-center gap-4 p-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
            <h2 className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
              Thank You!
            </h2>
            <p className="text-muted-foreground">
              Your donation has been recorded. Together, we make a difference in our communities.
            </p>
            <Button onClick={handleReset} variant="outline">
              Make Another Donation
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="mb-3 text-3xl font-bold text-foreground md:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
          Support Our Cause
        </h1>
        <p className="mx-auto max-w-xl text-muted-foreground leading-relaxed">
          Your generous donation helps us continue making a positive impact in communities across the Philippines.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            Donation Form
          </CardTitle>
          <CardDescription>
            Fill in your details and select a payment method to complete your donation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Donation Amount (PHP)</Label>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_AMOUNTS.map((amt) => (
                  <Button
                    key={amt}
                    type="button"
                    variant={amount === String(amt) ? "default" : "outline"}
                    size="sm"
                    onClick={() => setAmount(String(amt))}
                  >
                    {amt.toLocaleString()}
                  </Button>
                ))}
              </div>
              <Input
                type="number"
                placeholder="Or enter custom amount"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="message">Message (optional)</Label>
              <Textarea
                id="message"
                placeholder="Leave a message with your donation..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-3">
              <Label>Payment Method</Label>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
                className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
              >
                {PAYMENT_METHODS.map((method) => {
                  const Icon = PAYMENT_ICONS[method.value] ?? Wallet
                  return (
                    <label
                      key={method.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-all ${
                        paymentMethod === method.value
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <RadioGroupItem value={method.value} className="sr-only" />
                      <Icon className={`h-5 w-5 ${paymentMethod === method.value ? "text-primary" : "text-muted-foreground"}`} />
                      <span className={`text-sm font-medium ${paymentMethod === method.value ? "text-primary" : "text-foreground"}`}>
                        {method.label}
                      </span>
                    </label>
                  )
                })}
              </RadioGroup>
            </div>

            <Button type="submit" size="lg" className="mt-2 gap-2">
              <Heart className="h-4 w-4" />
              Complete Donation
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

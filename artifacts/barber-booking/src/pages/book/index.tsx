import React, { useState } from "react";
import { Link } from "wouter";
import config from "@/config";

export default function BookingWizard() {
  const [step, setStep] = useState(1);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border py-4 px-8 text-center bg-card">
        <Link href="/" className="text-2xl font-serif text-primary inline-block">{config.shopName}</Link>
      </header>

      <main className="flex-1 flex flex-col items-center p-8">
        <div className="w-full max-w-2xl">
          <div className="flex justify-between items-center mb-8 px-4 relative">
            <div className="absolute top-1/2 left-0 w-full h-px bg-border -z-10" />
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= s ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground'}`}>
                {s}
              </div>
            ))}
          </div>

          <div className="bg-card border border-border rounded-lg p-8">
            {step === 1 && (
              <div>
                <h2 className="text-2xl font-semibold mb-6">Select Services</h2>
                <div className="space-y-4 mb-8">
                  {/* Service list placeholder */}
                  <div className="flex items-center justify-between p-4 border border-border rounded cursor-pointer hover:border-primary">
                    <div>
                      <h4 className="font-medium">Premium Haircut</h4>
                      <p className="text-sm text-muted-foreground">45 mins</p>
                    </div>
                    <span className="font-semibold text-primary">$45</span>
                  </div>
                </div>
                <button onClick={() => setStep(2)} className="w-full bg-primary text-primary-foreground py-3 rounded font-medium">Continue</button>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-2xl font-semibold mb-6">Choose Date & Time</h2>
                <div className="mb-8 text-center text-muted-foreground p-12 border border-border border-dashed rounded">
                  Calendar and Time Slots Placeholder
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setStep(1)} className="flex-1 border border-border text-foreground py-3 rounded font-medium">Back</button>
                  <button onClick={() => setStep(3)} className="flex-1 bg-primary text-primary-foreground py-3 rounded font-medium">Continue</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-2xl font-semibold mb-6">Your Details</h2>
                <div className="space-y-4 mb-8">
                  <input type="text" placeholder="Full Name" className="w-full bg-background border border-border rounded p-3" />
                  <input type="email" placeholder="Email Address" className="w-full bg-background border border-border rounded p-3" />
                  <input type="tel" placeholder="Phone Number" className="w-full bg-background border border-border rounded p-3" />
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setStep(2)} className="flex-1 border border-border text-foreground py-3 rounded font-medium">Back</button>
                  <button onClick={() => setStep(4)} className="flex-1 bg-primary text-primary-foreground py-3 rounded font-medium">Confirm Booking</button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-2xl font-bold">✓</span>
                </div>
                <h2 className="text-2xl font-semibold mb-2">Booking Confirmed!</h2>
                <p className="text-muted-foreground mb-8">We've sent the details to your email.</p>
                <Link href="/" className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded font-medium">Return Home</Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

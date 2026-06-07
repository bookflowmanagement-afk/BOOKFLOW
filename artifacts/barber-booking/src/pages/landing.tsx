import React from "react";
import { Link } from "wouter";
import config from "@/config";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border py-4 px-8 flex justify-between items-center bg-card">
        <h1 className="text-2xl font-serif text-primary">{config.shopName}</h1>
        <nav className="flex gap-6 items-center">
          <Link href="/book" className="text-sm font-medium hover:text-primary transition-colors">Book Appointment</Link>
          <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">Barber Login</Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-5xl md:text-7xl font-bold font-serif mb-6 leading-tight max-w-3xl">
          {config.tagline.split("\n").map((line, i) => (
            <React.Fragment key={i}>{line}{i < config.tagline.split("\n").length - 1 && <br />}</React.Fragment>
          ))}
        </h2>
        <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mb-10">
          {config.subTagline}
        </p>
        <Link href="/book" className="bg-primary text-primary-foreground px-8 py-4 rounded-md font-semibold text-lg hover:bg-primary/90 transition-colors uppercase tracking-wider">
          Book Now
        </Link>
      </main>
    </div>
  );
}

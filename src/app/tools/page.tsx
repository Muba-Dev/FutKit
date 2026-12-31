"use client";
import dynamic from "next/dynamic";
const FutKitApp = dynamic(() => import("@/components/futkit-app").then((m) => m.FutKitApp), { ssr: false, loading: () => <div style={{minHeight:'100vh',display:'grid',placeItems:'center',background:'var(--color-canvas,#f8fafc)',color:'var(--color-ink,#1e1b4b)',fontFamily:'var(--font-sans,system-ui,sans-serif)'}}>Loading FUTKIT...</div> });
export default function Page() { return <FutKitApp initialScreen="tools" initialTool="CGPA calculator" />; }

"use client"

import { useEffect, useState } from "react"
import TokenWatcher from "@/components/TokenWatcher"
import { ToastContainer } from "react-toastify"

export default function ClientOnlyWrapper() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <>
      <TokenWatcher />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </>
  )
}

"use client"


import PlansPage from "@/components/pages/PlansPage"
import Link from "next/link"


function page() {
  return (
    <div className='flex items-center flex-col gap-4 justify-center h-screen'>
      <h2 className="text-5xl">Stock App</h2>
      <Link className="bg-white text-black rounded-md px-5 py-2" href="/stock-overview">
        Overview Stock
      </Link>
      <Link className="bg-white text-black rounded-md px-5 py-2" href="/signup/newUser">
        newUser
      </Link>
      <Link className="bg-white text-black rounded-md px-5 py-2" href="/signin">
        signIn
      </Link>
      <PlansPage />
    </div>
  )
}

export default page
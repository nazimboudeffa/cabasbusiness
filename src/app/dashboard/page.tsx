"use client";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { Plane } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import MyLines from "@/components/MyLines";

function Dashboard() {
    const { data: session, status } = useSession();

    useEffect(() => {
        if (status === "loading") return; // Wait for session to load
        if (!session) {
            redirect('/');
        }
    }, [session, status]);

    if (status === "loading") {
        return null; // Or a loading spinner
    }
    if (!session) {
        return null;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

            {/* Launch a New Line Section */}
            <div className="mb-8 rounded-lg border bg-slate-50 p-6 shadow-md">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="h-fit w-fit rounded-full bg-blue-100 p-3 text-blue-600">
                        <Plane className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-2xl font-semibold mb-3">
                            Launch a new line
                        </h2>
                        <p className="mb-5 text-gray-600">
                            Offer a shipping route to customers. Choose your
                            departure and arrival points, the date and time, the
                            transport mode, the weight you can carry and your
                            price per gram.
                        </p>
                        <Link
                            href="/dashboard/lines/new"
                            className={buttonVariants({ variant: "default" })}
                        >
                            Launch a Line
                        </Link>
                    </div>
                </div>
            </div>

            {/* My Lines Section */}
            <div className="mb-8 rounded-lg border bg-slate-50 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2 p-6 pb-0">
                    <h2 className="text-2xl font-semibold">My Lines</h2>
                    <Link
                        href="/lines"
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        Browse all lines
                    </Link>
                </div>
                <MyLines />
            </div>
        </div>
    )
}

export default Dashboard;

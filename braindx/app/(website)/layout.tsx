'use client'
import React from "react";
import Footer from "@/components/common/footer";
import Navbar from "@/components/common/nav-bar";

const WebsitePageLayout = ({
    children
}: {
    children: React.ReactNode;
}) => {
    return (
        <div>
            <Navbar />
            <main>
                {children}
            </main>
            <Footer />
        </div>
    );
}

export default WebsitePageLayout;
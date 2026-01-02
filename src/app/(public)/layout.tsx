import { PublicNavbar } from '@/components/layout';
import { Footer } from '@/components/layout';

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <PublicNavbar />
            <main>{children}</main>
            <Footer />
        </>
    );
}

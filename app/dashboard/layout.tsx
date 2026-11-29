import ThemeDark from "@/components/ThemeDark";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <ThemeDark />
      {children}
    </>
  );
}

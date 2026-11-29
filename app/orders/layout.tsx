import ThemeDark from "@/components/ThemeDark";

export default function OrdersLayout({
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

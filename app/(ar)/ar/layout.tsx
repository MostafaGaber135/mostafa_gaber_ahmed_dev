import Shell, { metadataFor } from "../../shell";

export { viewport } from "../../shell";
export const metadata = metadataFor("ar");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="ar">{children}</Shell>;
}

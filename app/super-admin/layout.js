export const metadata = {
  title: {
    default: "Platform Administration",
    template: "%s · CargoNex Admin",
  },
  robots: { index: false, follow: false },
};

export default function SuperAdminLayout({ children }) {
  return children;
}

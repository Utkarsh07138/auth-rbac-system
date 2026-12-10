const ROLE_CONFIG = {
  admin:   { label: "Admin",   className: "badge badge--admin" },
  manager: { label: "Manager", className: "badge badge--manager" },
  user:    { label: "User",    className: "badge badge--user" },
};

export default function RoleBadge({ role }) {
  const config = ROLE_CONFIG[role] ?? { label: role, className: "badge" };
  return <span className={config.className}>{config.label}</span>;
}

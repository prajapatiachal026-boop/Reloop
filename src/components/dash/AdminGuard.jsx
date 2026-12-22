import { ShieldAlert } from "lucide-react";

export default function AdminGuard({ user, children }) {
  if (user && user.role !== "admin") {
    return (
      <div className="rl-surface p-8">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="h-5 w-5" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-semibold text-primary">Administrator access only</h2>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          This console is limited to RELOOP administrators. Your account does not have that permission.
        </p>
      </div>
    );
  }
  return children;
}
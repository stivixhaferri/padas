"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { queryClient, trpc } from "@/utils/trpc";

import { useConfirm } from "./confirm";
import { DashboardPage } from "./page";
import { useDashboardUser } from "./user";

type Role = "admin" | "editor";
const roles: Record<Role, string> = { admin: "Admin", editor: "Editor" };

function RoleSelect({ id, value, disabled, onChange }: { id?: string; value: Role; disabled?: boolean; onChange: (r: Role) => void }) {
  return (
    <Select items={roles} value={value} disabled={disabled} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger id={id} aria-label="Role" className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="admin">Admin</SelectItem>
        <SelectItem value="editor">Editor</SelectItem>
      </SelectContent>
    </Select>
  );
}

export function Team() {
  const me = useDashboardUser();
  const confirm = useConfirm();
  const users = useQuery(trpc.cms.team.list.queryOptions(undefined, { enabled: me.role === "admin" }));
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<Role>("editor");
  const options = (message: string) => ({
    onSuccess: () => {
      toast.success(message);
      void queryClient.invalidateQueries({ queryKey: trpc.cms.team.list.queryKey() });
    },
    onError: (e: { message: string }) => toast.error(e.message),
  });
  const add = useMutation(trpc.cms.team.add.mutationOptions(options("Account created")));
  const change = useMutation(trpc.cms.team.setRole.mutationOptions(options("Role changed")));
  const remove = useMutation(trpc.cms.team.remove.mutationOptions(options("Account removed")));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (k: string) => String(form.get(k) ?? "");
    await add.mutateAsync({ name: text("name"), email: text("email"), password: text("password"), role });
    setOpen(false);
  };

  if (me.role !== "admin") {
    return (
      <DashboardPage title="Team">
        <p>Only admins can manage the team.</p>
      </DashboardPage>
    );
  }
  return (
    <DashboardPage
      title="Team"
      description="Admins manage everything. Editors manage content, prices and media, but not fields or accounts."
      actions={
        <Button onClick={() => setOpen(true)}>
          <Plus /> Add person
        </Button>
      }
    >
      {users.isPending ? (
        <Skeleton className="h-40" />
      ) : (
        <div className="overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader className="bg-muted/60 [&_th]:font-normal [&_th]:text-muted-foreground">
              <TableRow>
                <TableHead className="pl-4">Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {(users.data ?? []).map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="pl-4 font-medium">
                    {u.name}
                    {u.id === me.id && <span className="font-normal text-muted-foreground"> (you)</span>}
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <RoleSelect
                      value={u.role === "admin" ? "admin" : "editor"}
                      disabled={u.id === me.id}
                      onChange={(r) => change.mutate({ id: u.id, role: r })}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${u.name}`}
                      disabled={u.id === me.id}
                      onClick={async () => {
                        const ok = await confirm({
                          title: `Remove ${u.name}?`,
                          text: "They are signed out right away and lose access. Their work stays.",
                          action: "Remove",
                        });
                        if (ok) remove.mutate({ id: u.id });
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add a person</DialogTitle>
            <DialogDescription>No email is sent, so share the password with them yourself.</DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => submit(e).catch(() => {})}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="team-name">Name</FieldLabel>
                <Input id="team-name" name="name" required minLength={2} autoComplete="off" />
              </Field>
              <Field>
                <FieldLabel htmlFor="team-email">Email</FieldLabel>
                <Input id="team-email" name="email" type="email" required autoComplete="off" />
              </Field>
              <Field>
                <FieldLabel htmlFor="team-password">Password</FieldLabel>
                <Input id="team-password" name="password" type="password" required minLength={8} autoComplete="new-password" />
                <FieldDescription>At least 8 characters.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="team-role">Role</FieldLabel>
                <RoleSelect id="team-role" value={role} onChange={setRole} />
              </Field>
              <DialogFooter>
                <Button type="submit" disabled={add.isPending}>
                  Create account
                </Button>
              </DialogFooter>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardPage>
  );
}

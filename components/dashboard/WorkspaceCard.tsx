"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  Calendar,
  Mail,
  MoreVertical,
  MoreHorizontal,
  Shield,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import {
  updateWorkspaceStatus,
  updateCompanyStatus,
} from "@/app/dashboard/actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { EditWorkspaceDialog } from "./EditWorkspaceDialog";

export interface WorkspaceUser {
  full_names: string | null;
  email: string;
  role: string;
}

export interface Company {
  id: string;
  business_name: string;
  logo_url: string | null;
  status: string;
}

export interface Workspace {
  id: string;
  name: string;
  status: string;
  created_at: string;
  workspace_users: WorkspaceUser[];
  companies: Company[];
}

const statusColors = {
  ACTIVE: "bg-green-100 text-green-700 border-green-200",
  PENDING: "bg-amber-100 text-amber-700 border-amber-200",
  SUSPENDED: "bg-red-100 text-red-700 border-red-200",
  APPROVED: "bg-blue-100 text-blue-700 border-blue-200",
};

interface CardActionsProps {
  workspace: Workspace;
  onEdit: () => void;
}

function CardActions({ workspace, onEdit }: CardActionsProps) {
  const router = useRouter();

  const handleStatusToggle = async () => {
    try {
      const newStatus = workspace.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
      await updateWorkspaceStatus(workspace.id, newStatus);
      toast.success(`Workspace ${newStatus.toLowerCase()} successfully`);
      router.refresh();
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to update workspace status");
      }
    }
  };

  return (
    <DropdownMenuContent align="end" className="w-48">
      <DropdownMenuLabel>Actions</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={onEdit}>Edit Workspace</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        onClick={handleStatusToggle}
        className={
          workspace.status === "ACTIVE" ? "text-amber-600" : "text-green-600"
        }
      >
        {workspace.status === "ACTIVE"
          ? "Suspend Workspace"
          : "Activate Workspace"}
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
}

export default function WorkspaceCard({
  workspace,
  viewMode = "grid",
}: {
  workspace: Workspace;
  viewMode?: "grid" | "list";
}) {
  const owner = workspace.workspace_users?.[0];
  const company = workspace.companies?.[0];
  const companyCount = workspace.companies?.length || 0;
  const [showEditDialog, setShowEditDialog] = useState(false);

  if (viewMode === "list") {
    return (
      <div className="rounded-md border border-slate-300 bg-white p-4 hover:shadow-md transition-all hover:border-[#1F3A8A]/20 hover:bg-slate-50/50">
        <div className="flex items-center gap-4">
          <Avatar className="h-10 w-10 border-2 border-slate-200">
            <AvatarFallback className="bg-linear-to-br from-[#1F3A8A] to-[#2D4A9E] text-white text-sm">
              {workspace.name.charAt(0)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-semibold truncate">{workspace.name}</p>
              <Badge
                variant="outline"
                className={cn(
                  "text-xs",
                  statusColors[workspace.status as keyof typeof statusColors],
                )}
              >
                {workspace.status}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-0.5">
              <span className="flex items-center gap-1">
                <Mail className="h-3 w-3" />
                {owner?.email}
              </span>
              {company && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3 w-3" />
                    {company.business_name}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <CardActions workspace={workspace} onEdit={() => setShowEditDialog(true)} />
            </DropdownMenu>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group rounded-md border border-slate-300 bg-white p-5 space-y-4 hover:shadow-lg transition-all hover:border-[#1F3A8A]/30 hover:ring-1 hover:ring-[#1F3A8A]/10 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Avatar className="h-14 w-14 border-2 border-slate-100 group-hover:border-[#1F3A8A]/20 transition-colors shadow-sm">
          <AvatarFallback className="bg-linear-to-br from-[#1F3A8A] to-[#2D4A9E] text-white text-lg font-semibold">
            {workspace.name.charAt(0)}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-lg leading-tight truncate">
                {workspace.name}
              </p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                <Calendar className="h-3 w-3" />
                Created{" "}
                {formatDistanceToNow(new Date(workspace.created_at), {
                  addSuffix: true,
                })}
              </p>
            </div>
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                statusColors[workspace.status as keyof typeof statusColors],
              )}
            >
              {workspace.status}
            </Badge>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <CardActions workspace={workspace} onEdit={() => setShowEditDialog(true)} />
        </DropdownMenu>
      </div>

      {/* Owner Info */}
      {owner && (
        <div className="bg-slate-50/80 rounded-xl p-3 space-y-2 border border-slate-100">
          <div className="flex items-center gap-2 text-sm">
            <div className="h-6 w-6 rounded-full bg-[#1F3A8A]/10 flex items-center justify-center">
              <Shield className="h-3 w-3 text-[#1F3A8A]" />
            </div>
            <span className="font-medium">Owner:</span>
            <span className="text-muted-foreground truncate">
              {owner.email}
            </span>
          </div>
          {owner.full_names && (
            <p className="text-xs text-muted-foreground pl-8">
              {owner.full_names}
            </p>
          )}
        </div>
      )}

      {/* Company Info */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-1">
            <Building2 className="h-4 w-4" />
            Companies
          </span>
          <Badge variant="secondary" className="text-xs">
            {companyCount} {companyCount === 1 ? "company" : "companies"}
          </Badge>
        </div>

        {company ? (
          <div className="bg-linear-to-r from-slate-50 to-white rounded-xl p-3 border border-slate-100">
            <div className="flex items-center gap-3">
              {company.logo_url ? (
                <Image
                  src={company.logo_url}
                  alt={company.business_name}
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-lg object-cover"
                />
              ) : (
                <div className="h-8 w-8 rounded-lg bg-[#1F3A8A]/10 flex items-center justify-center">
                  <Building2 className="h-4 w-4 text-[#1F3A8A]" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">
                  {company.business_name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] px-1.5",
                      statusColors[company.status as keyof typeof statusColors],
                    )}
                  >
                    {company.status}
                  </Badge>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7  transition-opacity hover:bg-slate-200"
                  >
                    <MoreHorizontal className="h-4 w-4 text-slate-500" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Update Company Status</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {["APPROVED", "PENDING", "SUSPENDED"].map((status) => (
                    <DropdownMenuItem
                      key={status}
                      disabled={company.status === status}
                      onClick={async () => {
                        try {
                          await updateCompanyStatus(company.id, status);
                          toast.success(`Company set to ${status}`);
                        } catch (err: unknown) {
                          if (err instanceof Error) {
                            toast.error(err.message);
                          } else {
                            toast.error("Failed to update company status");
                          }
                        }
                      }}
                    >
                      Set to {status}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50/50 rounded-xl p-3 border border-amber-100">
            <p className="text-xs text-amber-700 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              No company onboarded yet
            </p>
          </div>
        )}
      </div>
      {/* Place the dialog here */}
      <EditWorkspaceDialog
        workspace={workspace}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />
    </div>
  );
}

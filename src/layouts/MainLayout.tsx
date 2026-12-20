import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SideBar from "@/components/SideBar";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { useSettingsContext } from "@/context/SettingsContext";
import { useAuth } from "@/hooks/useAuth";
import type {
  SettingsExportFormat,
  SettingsFontSize,
  SettingsPageSize,
  SettingsSidebarCollapse,
  SettingsTheme,
} from "@/types/settings";
import type { SidebarSection } from "@/types/types";
import { ChatBubbleBottomCenterTextIcon } from "@heroicons/react/24/outline";
import {
  ArrowBigLeftIcon,
  ArrowBigRightIcon,
  BookOpenIcon,
  BugIcon,
  DatabaseIcon,
  HomeIcon,
  InfoIcon,
  LockKeyholeIcon,
  LogOutIcon,
  Monitor,
  RefreshCw,
  SettingsIcon,
  SquarePenIcon,
  User2Icon,
  UserCircleIcon,
  UserRoundCheckIcon,
  UserRoundPenIcon,
} from "lucide-react";
import { useLayoutEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { Session, Loading, SignOut } = useAuth();

  const { Settings, updateSetting } = useSettingsContext();

  const SidebarSections: SidebarSection[] = [
    {
      title: "Navigation",
      links: [
        { label: "Home", to: "/", icon: <HomeIcon /> },
        {
          label: "Student Records",
          to: "/student-records",
          icon: <SquarePenIcon />,
          visible: !Session?.user.is_anonymous,
        },
        {
          label: "Manage Workstudy",
          to: "/workstudy",
          icon: <UserRoundPenIcon />,
          adminOnly: true,
        },
        {
          label: "Student Bookings",
          to: "/bookings",
          icon: <BookOpenIcon />,
          visible: !Session?.user.is_anonymous,
        },
      ],
    },
    {
      title: "Student Affairs",
      links: [
        {
          label: "Support Center Staff",
          to: "/student-affairs/support-center-staff",
          icon: <User2Icon />,
          adminOnly: true,
          visible: Session?.user.app_metadata.role === "student_affairs",
        },
        {
          label: "Workstudy Attendance",
          to: "/student-affairs/attendance",
          icon: <UserRoundCheckIcon />,
          visible: !Session?.user.is_anonymous,
        },
        {
          label: "About Program",
          to: "/student-affairs/about",
          icon: <InfoIcon />,
        },
      ],
    },
    {
      title: "Account",
      links: [
        {
          label: "Settings",
          to: "/settings",
          icon: <SettingsIcon />,
          visible: !Session?.user.is_anonymous,
        },
      ],
    },
    {
      title: "Support",
      links: [
        {
          label: "Submit Feedback",
          to: "/feedback",
          icon: <ChatBubbleBottomCenterTextIcon />,
        },
        {
          label: "Report an Issue",
          to: "/report",
          icon: <BugIcon />,
        },
      ],
    },
  ];

  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");

    if (!header) return;

    const updateHeaderHeight = () => {
      const height = header.getBoundingClientRect().height;

      document.documentElement.style.setProperty(
        "--header-height",
        `${height}px`,
      );
    };

    // Set the initial height.
    updateHeaderHeight();

    // Automatically update whenever the header's size changes.
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);

    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--header-height");
    };
  }, []);

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild disabled={Loading}>
          <div className="app-shell">
            <SidebarProvider className="min-w-0 flex-1 flex-col">
              <Header />

              <div className="layout min-w-0">
                <SideBar
                  Session={Session}
                  location={location}
                  Sections={SidebarSections}
                  LogOut={SignOut}
                  updateSetting={updateSetting}
                />

                <SidebarInset className="min-w-0 flex-1">
                  <main className="main">
                    <SidebarTrigger className="text-primary" />
                    <Outlet />
                  </main>

                  <Footer />
                </SidebarInset>
              </div>
            </SidebarProvider>
            <Toaster position="top-center" />
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="z-100000">
          <ContextMenuGroup>
            <ContextMenuLabel>Navigation</ContextMenuLabel>
            <ContextMenuItem
              className="cursor-pointer flex items-center gap-2 w-full"
              onClick={() => navigate(-1)}
            >
              <ArrowBigLeftIcon /> Back
            </ContextMenuItem>
            <ContextMenuItem
              className="cursor-pointer flex items-center gap-2 w-full"
              onClick={() => navigate(+1)}
            >
              Forward <ArrowBigRightIcon />
            </ContextMenuItem>
            <ContextMenuItem
              className="cursor-pointer flex items-center gap-2 w-full"
              onClick={() => window.location.reload()}
            >
              <RefreshCw /> Refresh
            </ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuSub>
            <ContextMenuLabel>Settings</ContextMenuLabel>
            <ContextMenuSubTrigger className="flex items-center gap-2 w-full">
              <SettingsIcon /> Settings
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuGroup>
                <ContextMenuLabel>Settings</ContextMenuLabel>
                <ContextMenuItem>
                  <Link
                    to="/settings"
                    className="flex items-center gap-2 w-full"
                  >
                    <UserCircleIcon /> Account
                  </Link>
                </ContextMenuItem>
                <ContextMenuItem>
                  <Link
                    to="/settings"
                    className="flex items-center gap-2 w-full"
                  >
                    <LockKeyholeIcon /> Security
                  </Link>
                </ContextMenuItem>
                <ContextMenuSub>
                  <ContextMenuSubTrigger className="flex items-center gap-2 w-full">
                    <Monitor /> Appearance
                  </ContextMenuSubTrigger>
                  <ContextMenuSubContent>
                    <ContextMenuGroup>
                      <ContextMenuLabel>Theme</ContextMenuLabel>
                      <ContextMenuRadioGroup
                        value={Settings.theme}
                        onValueChange={(value) =>
                          updateSetting("theme", value as SettingsTheme)
                        }
                      >
                        <ContextMenuRadioItem
                          value="system"
                          className="cursor-pointer"
                        >
                          System
                        </ContextMenuRadioItem>
                        <ContextMenuRadioItem
                          value="light"
                          className="cursor-pointer"
                        >
                          Light
                        </ContextMenuRadioItem>
                        <ContextMenuRadioItem
                          value="dark"
                          className="cursor-pointer"
                        >
                          Dark
                        </ContextMenuRadioItem>
                      </ContextMenuRadioGroup>
                    </ContextMenuGroup>
                    <ContextMenuGroup>
                      <ContextMenuLabel>Font Size</ContextMenuLabel>
                      <ContextMenuRadioGroup
                        value={Settings.fontSize}
                        onValueChange={(value) =>
                          updateSetting("fontSize", value as SettingsFontSize)
                        }
                      >
                        <ContextMenuRadioItem
                          value="normal"
                          className="cursor-pointer"
                        >
                          Normal
                        </ContextMenuRadioItem>
                        <ContextMenuRadioItem
                          value="large"
                          className="cursor-pointer"
                        >
                          Large
                        </ContextMenuRadioItem>
                      </ContextMenuRadioGroup>
                    </ContextMenuGroup>
                    <ContextMenuGroup>
                      <ContextMenuLabel>Sidebar Collapse</ContextMenuLabel>
                      <ContextMenuRadioGroup
                        value={Settings.sidebarCollapse}
                        onValueChange={(value) =>
                          updateSetting(
                            "sidebarCollapse",
                            value as SettingsSidebarCollapse,
                          )
                        }
                      >
                        <ContextMenuRadioItem
                          value="icon"
                          className="cursor-pointer"
                        >
                          Icons
                        </ContextMenuRadioItem>
                        <ContextMenuRadioItem
                          value="offcanvas"
                          className="cursor-pointer"
                        >
                          Full
                        </ContextMenuRadioItem>
                      </ContextMenuRadioGroup>
                    </ContextMenuGroup>
                    <ContextMenuGroup>
                      <ContextMenuLabel>Compact Mode</ContextMenuLabel>
                      <ContextMenuCheckboxItem
                        checked={Settings.compactMode}
                        onCheckedChange={(checked) =>
                          updateSetting("compactMode", checked)
                        }
                        className="cursor-pointer"
                      >
                        Compact Mode
                      </ContextMenuCheckboxItem>
                    </ContextMenuGroup>
                  </ContextMenuSubContent>
                </ContextMenuSub>
                <ContextMenuSub>
                  <ContextMenuSubTrigger className="flex items-center gap-2 w-full">
                    <DatabaseIcon /> Data and Records
                  </ContextMenuSubTrigger>
                  <ContextMenuSubContent>
                    <ContextMenuGroup>
                      <ContextMenuLabel>Page Size</ContextMenuLabel>
                      <ContextMenuRadioGroup
                        value={String(Settings.pageSize)}
                        onValueChange={(value) =>
                          updateSetting(
                            "pageSize",
                            Number(value) as SettingsPageSize,
                          )
                        }
                      >
                        <ContextMenuRadioItem
                          value="5"
                          className="cursor-pointer"
                        >
                          5 records per page
                        </ContextMenuRadioItem>
                        <ContextMenuRadioItem
                          value="10"
                          className="cursor-pointer"
                        >
                          10 records per page
                        </ContextMenuRadioItem>
                        <ContextMenuRadioItem
                          value="25"
                          className="cursor-pointer"
                        >
                          25 records per page
                        </ContextMenuRadioItem>
                        <ContextMenuRadioItem
                          value="50"
                          className="cursor-pointer"
                        >
                          50 records per page
                        </ContextMenuRadioItem>
                        <ContextMenuRadioItem
                          value="100"
                          className="cursor-pointer"
                        >
                          100 records per page
                        </ContextMenuRadioItem>
                      </ContextMenuRadioGroup>
                    </ContextMenuGroup>
                    <ContextMenuGroup>
                      <ContextMenuLabel>Export Format</ContextMenuLabel>
                      <ContextMenuRadioGroup
                        value={Settings.exportFormat}
                        onValueChange={(value) =>
                          updateSetting(
                            "exportFormat",
                            value as SettingsExportFormat,
                          )
                        }
                      >
                        <ContextMenuRadioItem
                          value="csv"
                          className="cursor-pointer"
                        >
                          CSV
                        </ContextMenuRadioItem>
                        <ContextMenuRadioItem
                          value="excel"
                          className="cursor-pointer"
                        >
                          Excel
                        </ContextMenuRadioItem>
                      </ContextMenuRadioGroup>
                    </ContextMenuGroup>
                  </ContextMenuSubContent>
                </ContextMenuSub>
              </ContextMenuGroup>
              <ContextMenuSeparator />
              <ContextMenuGroup>
                <ContextMenuLabel>Log Out</ContextMenuLabel>
                <ContextMenuItem
                  variant="destructive"
                  onClick={async () => await SignOut()}
                  className="cursor-pointer"
                >
                  <LogOutIcon /> Log out
                </ContextMenuItem>
              </ContextMenuGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuLabel>Support</ContextMenuLabel>
            <ContextMenuItem className="cursor-pointer">
              <Link to="/feedback" className="flex items-center gap-2 w-full">
                <ChatBubbleBottomCenterTextIcon /> Submit Feedback
              </Link>
            </ContextMenuItem>
            <ContextMenuItem className="cursor-pointer">
              <Link to="/report" className="flex items-center  gap-2 w-full">
                <BugIcon /> Report An Issue
              </Link>
            </ContextMenuItem>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
    </>
  );
}

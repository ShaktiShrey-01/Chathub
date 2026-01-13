import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import { Users } from "lucide-react";
import { formatMessageTime, getProfilePic, handleImageError } from "../lib/utils";

const Sidebar = () => {
  const { getUsers, users, selectedUser, setSelectedUser, isUsersLoading } = useChatStore();

  const { onlineUsers } = useAuthStore();
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const filteredUsers = showOnlineOnly
    ? users.filter((user) => onlineUsers.includes(user._id))
    : users;

  if (isUsersLoading) return <SidebarSkeleton />;

  return (
    <aside className="h-full w-20 lg:w-72 border-r border-base-300 flex flex-col transition-all duration-200">
      <div className="border-b border-base-300 w-full p-5">
        <div className="flex items-center gap-2">
          <Users className="size-6" />
          <span className="font-medium hidden lg:block">Contacts</span>
        </div>
        {/* TODO: Online filter toggle */}
        <div className="mt-3 hidden lg:flex items-center gap-2">
          <label className="cursor-pointer flex items-center gap-2">
            <input
  type="checkbox"
  checked={showOnlineOnly}
  onChange={(e) => setShowOnlineOnly(e.target.checked)}
  className="checkbox checkbox-sm 
             border-2 border-primary 
             focus:outline-none focus:ring-2 focus:ring-primary/40"
/>

            <span className="text-sm">Show online only</span>
          </label>
          <span className="text-xs text-zinc-500">({onlineUsers.length - 1} online)</span>
        </div>
      </div>

      <div className="overflow-y-auto w-full py-3">
        {filteredUsers.map((user) => {
          const isSelected = selectedUser?._id === user._id;
          const hasUnread = user.unreadCount > 0 && !isSelected; // Don't show unread if user is selected
          const latestMessageText = user.latestMessage?.text 
            ? (user.latestMessage.text.length > 30 
                ? user.latestMessage.text.substring(0, 30) + "..." 
                : user.latestMessage.text)
            : user.latestMessage?.image 
            ? "📷 Image" 
            : "No messages yet";
          
          return (
            <button
              key={user._id}
              onClick={() => setSelectedUser(user)}
              className={`
                w-full p-3 flex items-center gap-3
                hover:bg-base-300 transition-colors
                ${isSelected ? "bg-base-300 ring-1 ring-base-300" : ""}
                ${hasUnread ? "bg-base-200" : ""}
              `}
            >
              <div className="relative mx-auto lg:mx-0">
                <img
                  src={getProfilePic(user.profilePic)}
                  alt={user.fullName || user.name}
                  className="size-12 object-cover rounded-full"
                  onError={handleImageError}
                />
                {onlineUsers.includes(user._id) && (
                  <span
                    className="absolute bottom-0 right-0 size-3 bg-green-500 
                    rounded-full ring-2 ring-zinc-900"
                  />
                )}
              </div>

              {/* User info - only visible on larger screens */}
              <div className="hidden lg:block text-left min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium truncate">{user.fullName}</div>
                  {user.latestMessage && (
                    <div className="text-xs text-zinc-500 whitespace-nowrap">
                      {formatMessageTime(user.latestMessage.createdAt)}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <div className={`text-sm truncate ${hasUnread ? "font-semibold text-base-content" : "text-zinc-400"}`}>
                    {latestMessageText}
                  </div>
                  {hasUnread && (
                    <span className="bg-primary text-primary-content text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                      {user.unreadCount > 99 ? "99+" : user.unreadCount}
                    </span>
                  )}
                </div>
              </div>

              {/* Mobile view - show unread badge */}
              {hasUnread && (
                <div className="lg:hidden">
                  <span className="bg-primary text-primary-content text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                    {user.unreadCount > 99 ? "99+" : user.unreadCount}
                  </span>
                </div>
              )}
            </button>
          );
        })}

        {filteredUsers.length === 0 && (
          <div className="text-center text-zinc-500 py-4">
            {showOnlineOnly ? "No online users" : "No users found"}
          </div>
        )}
      </div>
    </aside>
  );
};
export default Sidebar;
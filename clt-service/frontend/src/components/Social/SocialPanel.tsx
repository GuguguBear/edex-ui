import React, { useState } from 'react';
import styled from 'styled-components';

const SocialContainer = styled.div`
  height: 100%;
  padding: 1vh;
  display: flex;
  flex-direction: column;
  gap: 1vh;
  overflow-y: auto;
`;

const SocialSection = styled.div`
  background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.05);
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 0.2vh;
  padding: 1vh;
  
  h4 {
    color: ${props => props.theme.colors.primary};
    font-size: 1.2vh;
    margin-bottom: 0.5vh;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    text-shadow: 0 0 5px ${props => props.theme.colors.primary};
  }
`;

const TabContainer = styled.div`
  display: flex;
  margin-bottom: 1vh;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  
  .tab {
    padding: 0.5vh 1vh;
    cursor: pointer;
    color: ${props => props.theme.colors.primary};
    opacity: 0.6;
    font-size: 1vh;
    border-bottom: 2px solid transparent;
    transition: all 0.3s ease;
    
    &.active {
      opacity: 1;
      border-bottom-color: ${props => props.theme.colors.primary};
      text-shadow: 0 0 5px ${props => props.theme.colors.primary};
    }
    
    &:hover {
      opacity: 0.8;
    }
  }
`;

const UserList = styled.div`
  .user {
    display: flex;
    align-items: center;
    padding: 0.3vh 0;
    font-size: 1vh;
    
    .status {
      width: 0.6vh;
      height: 0.6vh;
      border-radius: 50%;
      margin-right: 0.5vh;
      
      &.online { background: ${props => props.theme.colors.success}; box-shadow: 0 0 3px ${props => props.theme.colors.success}; }
      &.away { background: ${props => props.theme.colors.warning}; box-shadow: 0 0 3px ${props => props.theme.colors.warning}; }
      &.offline { background: ${props => props.theme.colors.error}; box-shadow: 0 0 3px ${props => props.theme.colors.error}; }
    }
    
    .username {
      color: ${props => props.theme.colors.primary};
      flex: 1;
    }
    
    .location {
      color: ${props => props.theme.colors.info};
      font-size: 0.8vh;
      opacity: 0.7;
    }
  }
`;

const ChatRoomList = styled.div`
  .room {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.4vh 0.5vh;
    margin: 0.2vh 0;
    background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.1);
    border: 1px solid transparent;
    border-radius: 0.2vh;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      border-color: ${props => props.theme.colors.border};
      background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.2);
    }
    
    .name {
      color: ${props => props.theme.colors.primary};
      font-size: 1vh;
    }
    
    .users {
      color: ${props => props.theme.colors.info};
      font-size: 0.9vh;
    }
  }
`;

const NotificationList = styled.div`
  .notification {
    padding: 0.5vh;
    margin: 0.3vh 0;
    background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.1);
    border-left: 3px solid ${props => props.theme.colors.primary};
    border-radius: 0.2vh;
    font-size: 0.9vh;
    
    .time {
      color: ${props => props.theme.colors.info};
      font-size: 0.8vh;
      opacity: 0.7;
    }
    
    .message {
      color: ${props => props.theme.colors.primary};
      margin-top: 0.2vh;
    }
    
    &.friend-request {
      border-left-color: ${props => props.theme.colors.success};
    }
    
    &.message {
      border-left-color: ${props => props.theme.colors.warning};
    }
    
    &.system {
      border-left-color: ${props => props.theme.colors.info};
    }
  }
`;

const QuickActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5vh;
  
  .action {
    padding: 0.5vh;
    background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.2);
    border: 1px solid ${props => props.theme.colors.border};
    border-radius: 0.2vh;
    color: ${props => props.theme.colors.primary};
    cursor: pointer;
    text-align: center;
    font-size: 1vh;
    transition: all 0.3s ease;
    
    &:hover {
      background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.3);
      box-shadow: 0 0 5px ${props => props.theme.colors.primary};
    }
  }
`;

interface SocialPanelProps {}

const SocialPanel: React.FC<SocialPanelProps> = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'rooms' | 'notifications'>('users');

  const onlineUsers = [
    { username: 'alice_dev', status: 'online', location: 'San Francisco' },
    { username: 'bob_admin', status: 'online', location: 'New York' },
    { username: 'charlie_user', status: 'away', location: 'London' },
    { username: 'diana_mod', status: 'online', location: 'Tokyo' },
    { username: 'eve_guest', status: 'online', location: 'Berlin' },
    { username: 'frank_dev', status: 'away', location: 'Sydney' },
    { username: 'grace_admin', status: 'online', location: 'Toronto' },
    { username: 'henry_user', status: 'offline', location: 'Paris' }
  ];

  const chatRooms = [
    { name: 'general', users: 42, topic: 'General discussion' },
    { name: 'tech-talk', users: 18, topic: 'Technology discussions' },
    { name: 'gaming', users: 31, topic: 'Gaming and esports' },
    { name: 'random', users: 25, topic: 'Random conversations' },
    { name: 'help', users: 8, topic: 'Help and support' },
    { name: 'announcements', users: 156, topic: 'Official announcements' }
  ];

  const notifications = [
    {
      id: 1,
      type: 'friend-request',
      time: '2 min ago',
      message: 'alice_dev sent you a friend request'
    },
    {
      id: 2,
      type: 'message',
      time: '5 min ago',
      message: 'New message in #tech-talk from bob_admin'
    },
    {
      id: 3,
      type: 'system',
      time: '10 min ago',
      message: 'System maintenance scheduled for tonight'
    },
    {
      id: 4,
      type: 'message',
      time: '15 min ago',
      message: 'charlie_user mentioned you in #general'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return (
          <UserList>
            {onlineUsers.map((user, index) => (
              <div key={index} className="user">
                <div className={`status ${user.status}`} />
                <div className="username">{user.username}</div>
                <div className="location">{user.location}</div>
              </div>
            ))}
          </UserList>
        );
      
      case 'rooms':
        return (
          <ChatRoomList>
            {chatRooms.map((room, index) => (
              <div key={index} className="room">
                <div className="name">#{room.name}</div>
                <div className="users">{room.users}</div>
              </div>
            ))}
          </ChatRoomList>
        );
      
      case 'notifications':
        return (
          <NotificationList>
            {notifications.map((notification) => (
              <div key={notification.id} className={`notification ${notification.type}`}>
                <div className="time">{notification.time}</div>
                <div className="message">{notification.message}</div>
              </div>
            ))}
          </NotificationList>
        );
      
      default:
        return null;
    }
  };

  return (
    <SocialContainer>
      {/* Social Navigation */}
      <SocialSection>
        <h4>Social Hub</h4>
        <TabContainer>
          <div 
            className={`tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users ({onlineUsers.filter(u => u.status === 'online').length})
          </div>
          <div 
            className={`tab ${activeTab === 'rooms' ? 'active' : ''}`}
            onClick={() => setActiveTab('rooms')}
          >
            Rooms ({chatRooms.length})
          </div>
          <div 
            className={`tab ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            Alerts ({notifications.length})
          </div>
        </TabContainer>
        {renderTabContent()}
      </SocialSection>

      {/* Quick Actions */}
      <SocialSection>
        <h4>Quick Actions</h4>
        <QuickActions>
          <div className="action">Join General Chat</div>
          <div className="action">Browse Forums</div>
          <div className="action">Find Friends</div>
          <div className="action">Create Room</div>
        </QuickActions>
      </SocialSection>

      {/* Network Globe */}
      <SocialSection>
        <h4>Global Network</h4>
        <div style={{ 
          height: '15vh', 
          background: 'radial-gradient(circle, rgba(170,207,209,0.1) 0%, rgba(5,8,13,1) 100%)',
          border: '1px solid rgba(170,207,209,0.3)',
          borderRadius: '0.2vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            width: '8vh',
            height: '8vh',
            border: '2px solid #aacfd1',
            borderRadius: '50%',
            position: 'relative',
            animation: 'spin 20s linear infinite'
          }}>
            {/* Simulated connection points */}
            <div style={{
              position: 'absolute',
              top: '10%',
              left: '20%',
              width: '0.4vh',
              height: '0.4vh',
              background: '#00ff00',
              borderRadius: '50%',
              boxShadow: '0 0 3px #00ff00'
            }} />
            <div style={{
              position: 'absolute',
              top: '60%',
              right: '15%',
              width: '0.4vh',
              height: '0.4vh',
              background: '#ffff00',
              borderRadius: '50%',
              boxShadow: '0 0 3px #ffff00'
            }} />
            <div style={{
              position: 'absolute',
              bottom: '20%',
              left: '40%',
              width: '0.4vh',
              height: '0.4vh',
              background: '#ff6b6b',
              borderRadius: '50%',
              boxShadow: '0 0 3px #ff6b6b'
            }} />
          </div>
          <div style={{
            position: 'absolute',
            bottom: '1vh',
            left: '1vh',
            fontSize: '0.8vh',
            color: '#aacfd1',
            opacity: 0.7
          }}>
            {onlineUsers.filter(u => u.status === 'online').length} users online
          </div>
        </div>
      </SocialSection>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </SocialContainer>
  );
};

export default SocialPanel;
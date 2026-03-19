import { Tabs } from 'expo-router';
import { Book, Search, PlusSquare, Activity, User } from 'lucide-react-native';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerStyle: { backgroundColor: '#121212', borderBottomWidth: 0, elevation: 0 },
                headerTintColor: '#fff',
                tabBarStyle: { backgroundColor: '#121212', borderTopWidth: 0.5, borderTopColor: '#333' },
                tabBarActiveTintColor: '#00ff88',
                tabBarInactiveTintColor: '#888',
            }}>
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Diario',
                    tabBarIcon: ({ color }) => <Book size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="search"
                options={{
                    title: 'Buscar',
                    tabBarIcon: ({ color }) => <Search size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="lists"
                options={{
                    title: 'Listas',
                    tabBarIcon: ({ color }) => <PlusSquare size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="activity"
                options={{
                    title: 'Actividad',
                    tabBarIcon: ({ color }) => <Activity size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Perfil',
                    tabBarIcon: ({ color }) => <User size={24} color={color} />,
                }}
            />
        </Tabs>
    );
}

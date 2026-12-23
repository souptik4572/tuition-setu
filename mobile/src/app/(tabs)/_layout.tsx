import { Tabs } from "expo-router";
import { House, MessageCircle, Users } from "lucide-react-native";
import { Text } from "react-native";
import { useWords } from "~/i18n";
import { font, useColors } from "~/theme";

export default function TabsLayout() {
  const c = useColors();
  const w = useWords();
  const label = (text: string) =>
    function TabLabel({ focused }: { focused: boolean }) {
      return <Text style={{ fontFamily: focused ? font.bold : font.medium, fontSize: 14, lineHeight: 20, color: focused ? c.ink : c.softInk }}>{text}</Text>;
    };
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: c.paper },
        tabBarActiveTintColor: c.ink,
        tabBarInactiveTintColor: c.softInk,
        tabBarStyle: { backgroundColor: c.paper, borderTopWidth: 2, borderTopColor: c.ink, elevation: 0, shadowOpacity: 0 },
        tabBarItemStyle: { paddingTop: 4 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: w.tabs.today, tabBarLabel: label(w.tabs.today), tabBarIcon: ({ color }) => <House size={24} color={color} /> }} />
      <Tabs.Screen name="messages" options={{ title: w.tabs.messages, tabBarLabel: label(w.tabs.messages), tabBarIcon: ({ color }) => <MessageCircle size={24} color={color} /> }} />
      <Tabs.Screen name="students" options={{ title: w.tabs.students, tabBarLabel: label(w.tabs.students), tabBarIcon: ({ color }) => <Users size={24} color={color} /> }} />
    </Tabs>
  );
}

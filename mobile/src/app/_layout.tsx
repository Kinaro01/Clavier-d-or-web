import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
    return (
        <>
            <StatusBar style="light" />

            <Stack
                screenOptions={{
                    headerStyle: {
                        backgroundColor: "#121212",
                    },
                    headerTintColor: "#FFFFFF",
                    contentStyle: {
                        backgroundColor: "#111111",
                    },
                }}
            >
                <Stack.Screen
                    name="index"
                    options={{
                        title: "Connexion"
                    }}
                />

                <Stack.Screen
                    name="accueil"
                    options={{
                        title: "Accueil"
                    }}
                />

                <Stack.Screen
                    name="inscription"
                    options={{
                        title: "Inscription"
                    }}
                />

                <Stack.Screen
                    name="question"
                    options={{
                        title: "Jeu"
                    }}
                />

                <Stack.Screen
                    name="resultat"
                    options={{
                        title: "Résultat"
                    }}
                />
            </Stack>
        </>
    );
}
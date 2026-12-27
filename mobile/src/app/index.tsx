import { useState } from "react";
import { Button, Text, TextInput } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { connexion } from "../services/api";

export default function ConnexionScreen() {
  const [pseudo, setPseudo] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const validerPseudo = async () => {
    const pseudoSaisi = pseudo.trim();

    if (pseudoSaisi === "") {
      setMessage("Veuillez entrer un pseudo.");
      return;
    }

    setMessage("");

    try {
      const data = await connexion(pseudoSaisi);
      setPseudo("");
      router.push({
        pathname: "/accueil",
        // transmission de l'id de la save vers la page d'accueil 
        params: { id_sauvegarde: String(data.id_sauvegarde) },
      });
    } catch (error) {
      if (error instanceof Error && "status" in error && error.status === 404) {
        setMessage("Pseudo invalide.");
        return;
      }

      setMessage(
        error instanceof Error && error.message
          ? error.message
          : "Impossible de contacter le serveur.",
      );
      console.error("Erreur de connexion :", error);
    }
  };

  return (
    <SafeAreaProvider>
    <SafeAreaView>
      <Text>Bienvenue dans le Clavier d'or ! (Mobile)</Text>
      <Text>Connexion</Text>

      <TextInput
        placeholder="Entrez votre pseudo"
        value={pseudo}
        onChangeText={setPseudo}
      />

      <Button title="Se connecter" onPress={validerPseudo} />

      <Text>{message}</Text>

      <Link href="/inscription">
        <Text>
          Pas de compte ?<Text> Inscrivez vous</Text>
        </Text>
      </Link>
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

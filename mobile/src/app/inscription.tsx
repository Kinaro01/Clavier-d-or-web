import { useState } from "react";
import { Button, Text, TextInput } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { inscription } from "../services/api";

export default function InscriptionScreen() {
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
      const data = await inscription(pseudoSaisi);
      setPseudo("");
      router.push({
        pathname: "/accueil",
        // transmission de l'id de la save vers la page d'accueil 
        params: { id_sauvegarde: String(data.id_sauvegarde) },
      });
    } catch (error) {
      setMessage(
        error instanceof Error && error.message
          ? error.message
          : "Impossible de contacter le serveur.",
      );
      console.error("Erreur lors de l'inscription :", error);
    }
  };

  return (
    <SafeAreaProvider>
    <SafeAreaView>
      <Text>Page d'inscription</Text>

      <TextInput
        placeholder="Entrez un pseudo"
        value={pseudo}
        onChangeText={setPseudo}
      />

      <Button title="S'inscrire" onPress={validerPseudo} />

      <Text>{message}</Text>

      <Link href="/">
        <Text>Retour à l'accueil</Text>
      </Link>
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

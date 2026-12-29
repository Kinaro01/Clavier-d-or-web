import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { inscription } from "../services/api";
import styleMobile from "../styles/styleMobile";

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
      <SafeAreaView style={[styleMobile.body, styleMobile.connexionInscription, { flex: 1 }]}>
        <Text style={[styleMobile.h2, styleMobile.connexionInscriptionHeading]}>
          Page d'inscription
        </Text>

        <View style={styleMobile.champTexte}>
          <TextInput
            style={styleMobile.champPseudo}
            placeholder="Entrez un pseudo"
            placeholderTextColor="#A0A0A0"
            value={pseudo}
            onChangeText={setPseudo}
          />

          <Pressable style={styleMobile.button} onPress={validerPseudo}>
            <Text style={{ color: "#D4A359", fontSize: 16 }}>S'inscrire</Text>
          </Pressable>
        </View>

        <Text style={[styleMobile.message, styleMobile.connexionInscriptionParagraph]}>
          {message}
        </Text>

        <Link href="/" style={styleMobile.link}>
          <Text style={styleMobile.link}>Retour à l'accueil</Text>
        </Link>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

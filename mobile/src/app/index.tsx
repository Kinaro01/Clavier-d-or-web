import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { connexion } from "../services/api";
import styleMobile from "../styles/styleMobile";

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
      <SafeAreaView style={[styleMobile.body, styleMobile.connexionInscription, { flex: 1 }]}>
        <View>
          <Text style={styleMobile.titre}>Bienvenue dans le Clavier d'or !</Text>
        </View>

        <Text style={[styleMobile.h2, styleMobile.connexionInscriptionHeading]}>Connexion</Text>

        <View style={styleMobile.champTexte}>
          <TextInput
            style={styleMobile.champPseudo}
            placeholder="Entrez votre pseudo"
            placeholderTextColor="#A0A0A0"
            value={pseudo}
            onChangeText={setPseudo}
          />

          <Pressable style={styleMobile.button} onPress={validerPseudo}>
            <Text style={{ color: "#D4A359", fontSize: 16 }}>Se connecter</Text>
          </Pressable>
        </View>

        <Text style={[styleMobile.message, styleMobile.connexionInscriptionParagraph]}>{message}</Text>

        <Link href="/inscription" style={styleMobile.link}>
          <Text style={styleMobile.link}>
            Pas de compte ?<Text style={styleMobile.linkSpan}> Inscrivez vous</Text>
          </Text>
        </Link>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

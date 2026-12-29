import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { exportPDF, recommencerTheme, scoreTheme } from "../services/api";
import styleMobile from "../styles/styleMobile";

export default function ResultatScreen() {
  const { id_sauvegarde, id_theme, theme_nom } = useLocalSearchParams<{
    id_sauvegarde?: string;
    id_theme?: string;
    theme_nom?: string;
  }>();
  const router = useRouter();
  const [score, setScore] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  const chargerScore = useCallback(async () => {
    if (!id_sauvegarde || !id_theme) {
      setMessage("Aucune sauvegarde ou aucun thème trouvé.");
      return;
    }

    try {
      const data = await scoreTheme(id_sauvegarde, id_theme);
      setScore(data.score_theme);
      setMessage("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Impossible de charger le score du thème.",
      );
      console.error("Erreur lors du chargement du score du thème :", error);
    }
  }, [id_sauvegarde, id_theme]);

  useEffect(() => {
    void chargerScore();
  }, [chargerScore]);

  const recommencer = async () => {
    if (!id_sauvegarde || !id_theme) {
      setMessage("Aucune sauvegarde ou aucun thème trouvé.");
      return;
    }

    setChargement(true);
    setMessage("");

    try {
      await recommencerTheme(id_sauvegarde, id_theme);
      router.replace({
        pathname: "/question",
        params: { id_sauvegarde, id_theme, theme_nom },
      });
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Impossible de recommencer le thème.",
      );
      console.error("Erreur lors de la réinitialisation du thème :", error);
    } finally {
      setChargement(false);
    }
  };

  const retournerAuMenu = () => {
    // si id connu, renvoi vers l'accueil du compte, sinon renvoi vers la page de connexion
    if (id_sauvegarde) {
      router.replace({ pathname: "/accueil", params: { id_sauvegarde } });
    } else {
      router.replace("/");
    }
  };

  const exporterPDF = async () => {
    if (!id_sauvegarde || !id_theme) {
      setMessage("Aucune sauvegarde ou aucun thème trouvé.");
      return;
    }

    setMessage("");

    try {
      const urlPDF = await exportPDF(id_sauvegarde, id_theme);
      await WebBrowser.openBrowserAsync(urlPDF);
    } catch (error) {
      setMessage("Impossible d'ouvrir le PDF des résultats.");
      console.error("Erreur lors de l'ouverture du PDF :", error);
    }
  };

  return (
    <SafeAreaProvider>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={[styleMobile.body, styleMobile.ecranResultat]}>
        <Text style={styleMobile.titre}>Clavier d'or</Text>

        <Text style={styleMobile.h2}>Fin de partie !</Text>

        <Text style={styleMobile.texteScoreFinal}>
          Score final du thème : {score ?? "..."} / 100
        </Text>

        <View style={styleMobile.boutonsResultat}>
          <Pressable
            style={[styleMobile.button, styleMobile.btnResultatButton]}
            onPress={() => void recommencer()}
            disabled={chargement}
          >
            <Text style={styleMobile.texteBoutonResultat}>Recommencer</Text>
          </Pressable>
          <Pressable
            style={[styleMobile.button, styleMobile.btnResultatButton]}
            onPress={retournerAuMenu}
          >
            <Text style={styleMobile.texteBoutonResultat}>Retour au menu</Text>
          </Pressable>
          <Pressable
            style={[styleMobile.button, styleMobile.btnResultatButton]}
            onPress={() => void exporterPDF()}
          >
            <Text style={styleMobile.texteBoutonResultat}>Exporter en PDF</Text>
          </Pressable>
        </View>

        {message ? <Text style={styleMobile.message}>{message}</Text> : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

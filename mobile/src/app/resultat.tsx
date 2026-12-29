import { useCallback, useEffect, useState } from "react";
import { Button, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { exportPDF, recommencerTheme, scoreTheme } from "../services/api";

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
      <SafeAreaView>
        <View>
          <Text>Clavier d'or (Mobile)</Text>
        </View>

        <View>
          <Text>Fin de partie !</Text>
        </View>

        <View>
          {theme_nom ? <Text>Thème : {theme_nom}</Text> : null}
          <Text>Score final du thème : {score ?? "..."}</Text>
        </View>

        <View>
          <Button
            title="Recommencer"
            onPress={() => void recommencer()}
            disabled={chargement}
          />
          <Button title="Retour au menu" onPress={retournerAuMenu} />
          <Button title="Exporter en PDF" onPress={() => void exporterPDF()} />
        </View>

        {message ? <Text>{message}</Text> : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

import { useEffect, useState } from "react";
import { Button, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { afficherTheme, scoreTotal } from "../services/api";

type Theme = {
  id: number;
  nom: string;
  demarre: boolean;
};

export default function AccueilScreen() {
  const { id_sauvegarde } = useLocalSearchParams<{
    id_sauvegarde?: string;
  }>();
  const [score, setScore] = useState<number | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (!id_sauvegarde) {
      setMessage("Aucune sauvegarde trouvée.");
      return;
    }

    let active = true;

    const chargerAccueil = async () => {
      try {
        const [scoreData, themesData] = await Promise.all([
          scoreTotal(id_sauvegarde),
          afficherTheme(id_sauvegarde),
        ]);

        if (active) {
          setScore(scoreData.score_total);
          setThemes(Array.isArray(themesData) ? themesData : []);
          setMessage("");
        }
      } catch (error) {
        if (active) {
          setMessage(
            error instanceof Error && error.message
              ? error.message
              : "Impossible de charger l'accueil.",
          );
        }
        console.error("Erreur lors du chargement de l'accueil :", error);
      }
    };

    void chargerAccueil();

    return () => {
      active = false;
    };
  }, [id_sauvegarde]);

  const deconnecter = () => {
    router.replace("/");
  };

  return (
    <SafeAreaProvider>
    <SafeAreaView>
      <View>
        <Text>Score total : {score ?? "..."} / 500</Text>
        <Text>Clavier d'or (Mobile)</Text>
        <Button title="Déconnexion" onPress={deconnecter} />
      </View>

      <View>
        <Text>Choisissez votre thème :</Text>
      </View>

      {themes.map((theme) => (
        <Button
          key={theme.id}
          title={theme.nom}
          onPress={() =>
            router.push({
              pathname: "/question",
              // transmission de l'id de la save, l'id du theme et le nom du theme vers la page des questions
              params: {
                id_sauvegarde,
                id_theme: String(theme.id),
                theme_nom: theme.nom,
              },
            })
          }
        />
      ))}

      {message ? <Text>{message}</Text> : null}
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

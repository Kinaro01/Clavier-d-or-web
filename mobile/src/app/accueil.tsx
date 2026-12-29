import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { afficherTheme, scoreTheme, scoreTotal } from "../services/api";
import styleMobile from "../styles/styleMobile";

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
  const [scoresThemes, setScoresThemes] = useState<Record<number, number>>({});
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
        const themesCharges: Theme[] = Array.isArray(themesData) ? themesData : [];
        const scoresCharges = await Promise.all(
          themesCharges.map(async (theme) => {
            try {
              const resultat = await scoreTheme(id_sauvegarde, String(theme.id));
              return [theme.id, Number(resultat.score_theme) || 0] as const;
            } catch (error) {
              console.error(`Erreur lors du chargement du score du thème ${theme.id} :`, error);
              return [theme.id, 0] as const;
            }
          }),
        );

        if (active) {
          setScore(scoreData.score_total);
          setThemes(themesCharges);
          setScoresThemes(Object.fromEntries(scoresCharges));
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

  const progression = Math.min(100, Math.max(0, ((score ?? 0) / 500) * 100));

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styleMobile.body, { flex: 1 }]}>
        <View style={styleMobile.centerSpace}>
          <Text style={styleMobile.titreAccueil}>Clavier d'or</Text>
          <View style={styleMobile.ligneScoreAccueil}>
            <View style={styleMobile.fondBarreProgression}>
              <View style={[styleMobile.barreProgression, { width: `${progression}%` }]} />
            </View>
            <Text style={styleMobile.texteScoreAccueil}>{score ?? "..."} / 500</Text>
          </View>
        </View>

        <View style={styleMobile.center}>
          <Text style={styleMobile.h2}>Choisissez votre thème :</Text>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styleMobile.listeCartesThemes}
          showsVerticalScrollIndicator={false}
        >
          {themes.map((theme) => {
            return (
              <Pressable
                key={theme.id}
                style={styleMobile.carteTheme}
                onPress={() =>
                  router.push({
                    pathname: "/question",
                    params: {
                      id_sauvegarde,
                      id_theme: String(theme.id),
                      theme_nom: theme.nom,
                    },
                  })
                }
              >
                <Text style={[styleMobile.nomThemeCarte, { flex: 1 }]}>
                  {theme.nom}
                </Text>
                <View style={styleMobile.conteneurScoreTheme}>
                  <Text style={styleMobile.texteScoreTheme}>
                    {scoresThemes[theme.id] ?? 0} / 100
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {message ? <Text style={styleMobile.message}>{message}</Text> : null}

        <View style={styleMobile.piedDePageAccueil}>
          <Pressable style={styleMobile.boutonDeconnexion} onPress={deconnecter}>
            <Text style={styleMobile.texteDeconnexion}>Déconnexion</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

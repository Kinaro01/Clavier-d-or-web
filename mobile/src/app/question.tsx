import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { afficherQuestion, scoreTheme, verifierQuestion } from "../services/api";
import styleMobile from "../styles/styleMobile";

type Question = {
  type: string;
  nom: string;
  indice: string;
  reponse_a: string;
  reponse_b: string;
  reponse_c: string;
  reponse_d: string;
};

type LettreReponse = "A" | "B" | "C" | "D";

type ChoixReponse = {
  lettre: LettreReponse;
  texte: string;
};

export default function QuestionScreen() {
  const { id_sauvegarde, id_theme, theme_nom } = useLocalSearchParams<{
    id_sauvegarde?: string;
    id_theme?: string;
    theme_nom?: string;
  }>();
  const router = useRouter();
  const [question, setQuestion] = useState<Question | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [indiceVisible, setIndiceVisible] = useState(false);
  const [reponseChoisie, setReponseChoisie] = useState<LettreReponse | null>(null);
  const [reponseCorrecte, setReponseCorrecte] = useState<boolean | null>(null);
  const [reponseEnFocus, setReponseEnFocus] = useState<LettreReponse | null>(null);
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  const chargerScore = useCallback(async () => {
    if (!id_sauvegarde || !id_theme) return;

    try {
      const data = await scoreTheme(id_sauvegarde, id_theme);
      setScore(data.score_theme);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Impossible de charger le score.",
      );
      console.error("Erreur lors du chargement du score du thème :", error);
    }
  }, [id_sauvegarde, id_theme]);

  const chargerQuestion = useCallback(async () => {
    if (!id_sauvegarde || !id_theme) {
      setMessage("Aucune sauvegarde ou aucun thème trouvé.");
      return;
    }

    setChargement(true);
    setMessage("");

    try {
      const data = await afficherQuestion(id_sauvegarde, id_theme);
      
      // si toutes les réponses ont été répondu, renvoi vers la page de résultat
      if (data === null || data === undefined) {
        router.replace({
          pathname: "/resultat",
          params: { id_sauvegarde, id_theme, theme_nom },
        });
        return;
      }

      setQuestion(data);
      setReponseChoisie(null);
      setReponseCorrecte(null);
      setIndiceVisible(false);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Impossible de charger la question.",
      );
      console.error("Erreur lors du chargement de la question :", error);
    } finally {
      setChargement(false);
    }
  }, [id_sauvegarde, id_theme, router, theme_nom]);

  useEffect(() => {
    void chargerQuestion();
    void chargerScore();
  }, [chargerQuestion, chargerScore]);

  const choisirReponse = async (lettre: LettreReponse) => {
    if (!id_sauvegarde || !id_theme || reponseChoisie || chargement) return;

    setChargement(true);
    setMessage("");

    try {
      const resultat = await verifierQuestion(id_sauvegarde, id_theme, lettre);
      setReponseChoisie(lettre);
      setReponseCorrecte(Boolean(resultat.correct));
      setIndiceVisible(false);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Impossible de vérifier la réponse.",
      );
      console.error("Erreur lors de la vérification de la réponse :", error);
    } finally {
      setChargement(false);
    }
  };

  const choix: ChoixReponse[] = question
    ? [
        { lettre: "A", texte: question.reponse_a ?? "" },
        { lettre: "B", texte: question.reponse_b ?? "" },
        { lettre: "C", texte: question.reponse_c ?? "" },
        { lettre: "D", texte: question.reponse_d ?? "" },
      ]
    : [];

  const retournerAuMenu = () => {
    // si id connu, renvoi vers l'accueil du compte, sinon renvoi vers la page de connexion
    if (id_sauvegarde) {
      router.replace({ pathname: "/accueil", params: { id_sauvegarde } });
    } else {
      router.replace("/");
    }
  };

  const questionSuivante = async () => {
    await chargerQuestion();
    await chargerScore();
  };

  const indiceDesactive = indiceVisible || reponseChoisie !== null || chargement;

  return (
    <SafeAreaProvider>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={[styleMobile.body, { flex: 1 }]}>
        <View style={styleMobile.enteteJeu}>
          <View style={styleMobile.barreNavigationJeu}>
            <Pressable
              style={[styleMobile.boutonDeconnexion, styleMobile.boutonRetourJeuTopbar]}
              onPress={retournerAuMenu}
            >
              <Text style={styleMobile.texteDeconnexion}>‹  Retour au menu</Text>
            </Pressable>
            <Text style={styleMobile.titreBarreJeu}>Jeu</Text>
          </View>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styleMobile.contenuJeu}
          showsVerticalScrollIndicator={false}
        >
          <View style={styleMobile.resumeJeu}>
            <Text style={styleMobile.scoreBarreJeu}>
              Score thème : {score ?? "..."} / 100
            </Text>
            <Text style={styleMobile.titreJeu}>Clavier d'or</Text>
          </View>

          <View style={styleMobile.center}>
            <Text style={[styleMobile.h2, styleMobile.titreThemeQuestion]}>
              Thème : {theme_nom ?? ""}
            </Text>
          </View>

          {question ? (
            <>
              <View style={styleMobile.center}>
                <View style={styleMobile.cardQuestion}>
                  <Text style={styleMobile.question}>
                    Question <Text style={styleMobile.typeQuestion}>{question.type ?? ""}</Text>
                    {" : "}{question.nom ?? ""}
                  </Text>
                  {indiceVisible ? (
                    <Text style={styleMobile.indice}>Indice : {question.indice ?? ""}</Text>
                  ) : null}
                </View>
              </View>

              <View style={styleMobile.reponses}>
                {choix.map(({ lettre, texte }) => {
                  const estSelectionnee = lettre === reponseChoisie;
                  const estEnFocus = lettre === reponseEnFocus;
                  const styleResultat = estSelectionnee
                    ? reponseCorrecte
                      ? styleMobile.reponseCorrecte
                      : styleMobile.reponseIncorrecte
                    : undefined;

                  return (
                    <Pressable
                      key={lettre}
                      style={({ pressed }) => [
                        styleMobile.btnReponse,
                        styleResultat,
                        estEnFocus ? styleMobile.reponseFocus : undefined,
                        pressed ? styleMobile.reponsePresse : undefined,
                      ]}
                      onPress={() => void choisirReponse(lettre)}
                      onFocus={() => setReponseEnFocus(lettre)}
                      onBlur={() => setReponseEnFocus(null)}
                      disabled={reponseChoisie !== null || chargement}
                      accessibilityRole="button"
                      accessibilityState={{
                        disabled: reponseChoisie !== null || chargement,
                        selected: estSelectionnee,
                      }}
                    >
                      <Text
                        style={[
                          styleMobile.texteReponse,
                          estSelectionnee ? { color: "#F5F1E8" } : undefined,
                        ]}
                      >
                        {texte}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {reponseChoisie ? (
                <View style={styleMobile.zoneQuestionSuivante}>
                  <Pressable
                    style={styleMobile.button}
                    onPress={() => void questionSuivante()}
                    disabled={chargement}
                  >
                    <Text style={{ color: "#D4A359", fontSize: 16 }}>
                      Question suivante
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </>
          ) : chargement ? (
            <Text style={styleMobile.question}>Chargement de la question…</Text>
          ) : null}

          {message ? <Text style={styleMobile.message}>{message}</Text> : null}
        </ScrollView>

        <View style={styleMobile.piedQuestion}>
          <Pressable
            style={[
              styleMobile.btnIndice,
              indiceDesactive ? styleMobile.btnIndiceDisabled : undefined,
            ]}
            onPress={() => setIndiceVisible(true)}
            disabled={indiceDesactive}
          >
            <Text
              style={[
                styleMobile.texteBoutonIndice,
                indiceDesactive ? { color: "#666666" } : undefined,
              ]}
            >
              Indice
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

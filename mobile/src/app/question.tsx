import { useCallback, useEffect, useState } from "react";
import { Button, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { afficherQuestion, scoreTheme, verifierQuestion} from "../services/api";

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
  const [reponseChoisie, setReponseChoisie] = useState<LettreReponse | null>(
    null,
  );
  const [reponseCorrecte, setReponseCorrecte] = useState<boolean | null>(null);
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

  return (
    <SafeAreaProvider>
      <SafeAreaView>
        <View>
          <Text>Score thème : {score ?? "..."} / 100</Text>
          <Text>Clavier d'or (Mobile)</Text>
          <Button title="Retour au menu" onPress={retournerAuMenu} />
        </View>

        <View>
          <Text>Thème : {theme_nom ?? ""}</Text>
        </View>

        {question ? (
          <>
            <View>
              <Text>
                Question {question.type ?? ""} : {question.nom ?? ""}
              </Text>
              {indiceVisible ? <Text>Indice : {question.indice ?? ""}</Text> : null}
            </View>

            <View>
              {choix.map(({ lettre, texte }) => (
                <View key={lettre}>
                  <Button
                    title={texte}
                    onPress={() => void choisirReponse(lettre)}
                    disabled={reponseChoisie !== null || chargement}
                    color={
                      lettre === reponseChoisie
                        ? reponseCorrecte
                          ? "#2e7d32"
                          : "#c62828"
                        : undefined
                    }
                  />
                </View>
              ))}
            </View>

            {reponseChoisie ? (
              <Button
                title="Question suivante"
                onPress={() => void questionSuivante()}
                disabled={chargement}
              />
            ) : null}

            <Button
              title="Indice"
              onPress={() => setIndiceVisible(true)}
              disabled={indiceVisible || reponseChoisie !== null || chargement}
            />
          </>
        ) : chargement ? (
          <Text>Chargement de la question…</Text>
        ) : null}

        {message ? <Text>{message}</Text> : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

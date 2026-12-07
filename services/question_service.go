package services

import (
	"database/sql"
	"projet/models"


)


func Rechercher_question(v_id_save int64, v_id_controle_sauvegarde_theme int64) *models.Question {

	// récupération des éléments de la table questions
	// + right join vers la table sauvegardeQuestion pour trier par save et id du thème
	var q models.Question
	resultat_question := Base_donnees().QueryRow("SELECT q.id, q.theme_id, q.type_question, q.libelle, q.option_a, q.option_b, q.option_c, q.option_d, q.est_correcte, q.indice FROM questions q RIGHT JOIN sauvegardeQuestion sq ON q.id = sq.question_id WHERE sq.sauvegarde_id = ? AND sq.sauvegarde_id_theme = ? AND sq.complete = false ORDER BY sq.question_id ASC", v_id_save, v_id_controle_sauvegarde_theme)
	err := resultat_question.Scan(&q.Id, &q.Theme_id, &q.Type, &q.Nom, &q.Reponse_a, &q.Reponse_b, &q.Reponse_c, &q.Reponse_d, &q.Est_correct, &q.Indice)
	if err == sql.ErrNoRows {
		return nil
	}
	return &q
}



func Resultat_question(choix string, q models.Question, idSauvegarde int64, idSauvegardeTheme int64) (bool) {
    db := Base_donnees()
    defer db.Close()

    tx, err := db.Begin()
    if err != nil {
        return false
    }
    defer tx.Rollback()

    correcte := choix == q.Est_correct
    score := 0
    if correcte {
        score = 5
    }

    // Modifie uniquement la progression de ce joueur, dans ce thème.
    resultat, err := tx.Exec(`UPDATE sauvegardeQuestion SET complete = 1, score_question = ? WHERE sauvegarde_id = ? AND sauvegarde_id_theme = ? AND question_id = ? AND complete = 0`, score, idSauvegarde, idSauvegardeTheme, q.Id)
    if err != nil {
        return false
    }

    lignesModifiees, err := resultat.RowsAffected()
    if err != nil {
        return false
    }
    if lignesModifiees == 0 {
        return false
    }

	
    _, err = tx.Exec(`UPDATE sauvegardeTheme SET theme_demarre = 1 WHERE id = ? AND sauvegarde_id = ? AND theme_id = ?`, idSauvegardeTheme, idSauvegarde, q.Theme_id)
    if err != nil {
        return false
    }

    if err := tx.Commit(); err != nil {
        return false
    }

    return correcte
}
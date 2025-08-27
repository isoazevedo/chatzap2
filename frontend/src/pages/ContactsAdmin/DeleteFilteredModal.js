import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Paper
} from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import { i18n } from "../../translate/i18n";
import WarningIcon from "@material-ui/icons/Warning";

const useStyles = makeStyles((theme) => ({
  dialog: {
    minWidth: 400,
  },
  content: {
    padding: theme.spacing(2),
  },
  textField: {
    marginTop: theme.spacing(2),
    width: "100%",
  },
  alert: {
    marginTop: theme.spacing(2),
  },
}));

const DeleteFilteredModal = ({ open, onClose, onConfirm, contactCount, currentFilters }) => {
  const classes = useStyles();
  const [confirmationText, setConfirmationText] = useState("");
  const [error, setError] = useState("");

  const requiredText = "Deletar contatos filtrados";
  const isConfirmed = confirmationText === requiredText;

  const handleConfirm = () => {
    if (isConfirmed) {
      onConfirm();
      setConfirmationText("");
      setError("");
    } else {
      setError("Digite exatamente: 'Deletar contatos filtrados'");
    }
  };

  const handleClose = () => {
    setConfirmationText("");
    setError("");
    onClose();
  };

  const handleTextChange = (e) => {
    setConfirmationText(e.target.value);
    if (error) setError("");
  };

  return (
    <Dialog open={open} onClose={handleClose} className={classes.dialog}>
      <DialogTitle>
        Confirmar Exclusão em Lote
      </DialogTitle>
      <DialogContent className={classes.content}>
        <Typography variant="body1" gutterBottom>
          Você está prestes a deletar <strong>{contactCount}</strong> contatos que correspondem aos filtros atuais.
        </Typography>
        
        <Typography variant="body2" color="textSecondary" gutterBottom>
          Filtros ativos:
        </Typography>
        <Box component="ul" style={{ margin: "8px 0", paddingLeft: "20px" }}>
          {currentFilters.searchParam && (
            <li>Busca: "{currentFilters.searchParam}"</li>
          )}
          {currentFilters.searchContactId && (
            <li>ID do Contato: {currentFilters.searchContactId}</li>
          )}
          {currentFilters.numberPrefix && (
            <li>
              Prefixo: {currentFilters.numberPrefix}
              {currentFilters.invertPrefix === "true" ? " (excluindo)" : " (incluindo)"}
            </li>
          )}
          {currentFilters.searchInitialDate && currentFilters.searchFinalDate && (
            <li>
              Período: {new Date(currentFilters.searchInitialDate).toLocaleDateString()} até {new Date(currentFilters.searchFinalDate).toLocaleDateString()}
            </li>
          )}
        </Box>

        <Paper 
          elevation={1} 
          className={classes.alert}
          style={{ 
            backgroundColor: "#fff3cd", 
            border: "1px solid #ffeaa7",
            padding: "12px",
            display: "flex",
            alignItems: "center"
          }}
        >
          <WarningIcon style={{ color: "#856404", marginRight: "8px" }} />
          <Typography variant="body2" style={{ color: "#856404" }}>
            <strong>Atenção:</strong> Esta ação é irreversível e não pode ser desfeita!
          </Typography>
        </Paper>

        <Typography variant="body2" style={{ marginTop: "16px", marginBottom: "8px" }}>
          Para confirmar, digite exatamente: <strong>"{requiredText}"</strong>
        </Typography>

        <TextField
          className={classes.textField}
          variant="outlined"
          size="small"
          value={confirmationText}
          onChange={handleTextChange}
          placeholder={requiredText}
          error={!!error}
          helperText={error}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="primary">
          Cancelar
        </Button>
        <Button 
          onClick={handleConfirm} 
          color="secondary" 
          variant="contained"
          disabled={!isConfirmed}
        >
          Deletar {contactCount} Contatos
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteFilteredModal; 
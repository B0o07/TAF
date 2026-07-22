import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Dashboard() {
  const [streakDiario, setStreakDiario] = useState(0);
  const [missaoCumprida, setMissaoCumprida] = useState(false);
  const [ultimaDataTreino, setUltimaDataTreino] = useState<string | null>(null);

  const metaAtual = {
    flexoes: 21,
    barra: 3,
    abdominal: 30,
    corrida: 2400,
  };

  const [progresso, feitasHoje] = useState({ flexoes: 0, barra: 0, abdominal: 0, corrida: 0 });

  const pegarDataHoje = (): string => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  };

  // CARREGAR DADOS SALVOS AO ABRIR O APP
  useEffect(() => {
    carregarDadosSalvos();
  }, []);

  const carregarDadosSalvos = async () => {
    try {
      const streakSalvo = await AsyncStorage.getItem('@milico_streak');
      const ultimaDataSalva = await AsyncStorage.getItem('@milico_ultima_data');
      const dataHoje = pegarDataHoje();

      if (streakSalvo) {
        setStreakDiario(parseInt(streakSalvo, 10));
      }

      if (ultimaDataSalva) {
        setUltimaDataTreino(ultimaDataSalva);

        if (ultimaDataSalva === dataHoje) {
          setMissaoCumprida(true);
        } else {
          const dataAnterior = new Date(ultimaDataSalva);
          const dataAtual = new Date(dataHoje);
          const diferencaDias = (dataAtual.getTime() - dataAnterior.getTime()) / (1000 * 60 * 60 * 24);

          if (diferencaDias > 1) {
            setStreakDiario(0);
            await AsyncStorage.setItem('@milico_streak', '0');
          }
        }
      }
    } catch (error) {
      console.error("Erro ao carregar os dados:", error);
    }
  };

  const salvarDadosNoDispositivo = async (novoStreak: number, novaData: string) => {
    try {
      await AsyncStorage.setItem('@milico_streak', String(novoStreak));
      await AsyncStorage.setItem('@milico_ultima_data', novaData);
    } catch (error) {
      console.error("Erro ao salvar os dados:", error);
    }
  };

  const atualizarExercicio = (exercicio: keyof typeof progresso, texto: string) => {
    const valorNumerico = parseInt(texto) || 0;
    feitasHoje((estadoAnterior) => ({
      ...estadoAnterior,
      [exercicio]: valorNumerico,
    }));
  };

  return (
    <ScrollView style={styles.containerGeral}>
      <View style={styles.cardInfo}>
        <Text style={styles.textoCardGrito}>Simulado TAF - Execução</Text>
        <Text style={styles.streak}>🔥 Streak: {streakDiario} Dias</Text>
        
        <View style={styles.cardMissaoDia}>
          <Text style={styles.focoDiaHeader}>🎯 Marcas Atingidas Hoje</Text>

          {/* Bloco de Flexão */}
          <View style={styles.linhaExercicio}>
            <Text style={styles.textoLabelExercicio}>
              Flexões (Meta: {metaAtual.flexoes})
            </Text>
            <TextInput
              style={styles.caixaTexto}
              placeholder='0'
              placeholderTextColor="#71717a"
              keyboardType="numeric"
              value={String(progresso.flexoes)}
              onChangeText={(texto) => atualizarExercicio('flexoes', texto)}
            />
          </View>

          {/* Bloco de Abdominais */}
          <View style={styles.linhaExercicio}>
            <Text style={styles.textoLabelExercicio}>
              Abdominais (Meta: {metaAtual.abdominal})
            </Text>
            <TextInput
              style={styles.caixaTexto}
              placeholder='0'
              placeholderTextColor="#71717a"
              keyboardType="numeric"
              value={String(progresso.abdominal)}
              onChangeText={(texto) => atualizarExercicio('abdominal', texto)}
            />
          </View>

          {/* Bloco de Barra Fixa */}
          <View style={styles.linhaExercicio}>
            <Text style={styles.textoLabelExercicio}>
              Barra Fixa (Meta: {metaAtual.barra})
            </Text>
            <TextInput
              style={styles.caixaTexto}
              placeholder='0'
              placeholderTextColor="#71717a"
              keyboardType="numeric"
              value={String(progresso.barra)}
              onChangeText={(texto) => atualizarExercicio('barra', texto)}
            />
          </View>

          {/* Bloco de Corrida */}
          <View style={styles.linhaExercicio}>
            <Text style={styles.textoLabelExercicio}>
              Corrida (Meta: {metaAtual.corrida}m)
            </Text>
            <TextInput
              style={styles.caixaTexto}
              placeholder='0'
              placeholderTextColor="#71717a"
              keyboardType="numeric"
              value={String(progresso.corrida)}
              onChangeText={(texto) => atualizarExercicio('corrida', texto)}
            />
          </View>

          <TouchableOpacity 
            style={[styles.botaoMissao, missaoCumprida && styles.botaoMissaoConcluida]} 
            onPress={async () => {
              if (missaoCumprida) {
                Alert.alert("Aviso", "Você já registrou o treino de hoje, guerreiro!");
                return;
              }

              const dataHoje = pegarDataHoje();
              let novoStreak = streakDiario;

              if (ultimaDataTreino) {
                const dataAnterior = new Date(ultimaDataTreino);
                const dataAtual = new Date(dataHoje);
                const diferencaTempo = dataAtual.getTime() - dataAnterior.getTime();
                const diferencaDias = diferencaTempo / (1000 * 60 * 60 * 24);

                if (diferencaDias > 1) {
                  Alert.alert("⚠️ FALHA NA MISSÃO", "Você ficou mais de 24h sem treinar. A sua streak foi zerada!");
                  novoStreak = 1;
                } else if (diferencaDias === 1) {
                  novoStreak += 1;
                }
              } else {
                novoStreak += 1;
              }

              setStreakDiario(novoStreak);
              setUltimaDataTreino(dataHoje);
              setMissaoCumprida(true);

              await salvarDadosNoDispositivo(novoStreak, dataHoje);

              Alert.alert("Missão Cumprida!", "Progresso de hoje garantido e salvo no sistema!");
            }}>
            <Text style={styles.textoBotaoMissao}>
              {missaoCumprida ? "🛡️ TREINO DE HOJE CONCLUÍDO" : "⚔️ REGISTRAR TREINO DO DIA"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  containerGeral: {
    flex: 1,
    backgroundColor: '#121214',
  },
  cardInfo: {
    backgroundColor: '#1a1e16',
    padding: 20,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#3f6212',
  },
  textoCardGrito: {
    color: '#ecfccb',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  streak: {
    color: '#fb923c',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  cardMissaoDia: {
    backgroundColor: '#272d22',
    padding: 16,
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#fb923c',
  },
  focoDiaHeader: {
    color: '#fb923c',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  linhaExercicio: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#1a1e16',
    padding: 12,
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#65a30d',
  },
  textoLabelExercicio: {
    fontSize: 14,
    color: '#e4e4e7',
    fontWeight: 'bold',
  },
  caixaTexto: {
    backgroundColor: '#121214',
    color: '#4ade80',
    fontSize: 16,
    fontWeight: 'bold',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#3f6212',
    width: 70,
    textAlign: 'center',
  },
  botaoMissao: {
    backgroundColor: '#3f6212',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#65a30d',
    marginTop: 10,
  },
  botaoMissaoConcluida: {
    backgroundColor: '#14532d',
    borderColor: '#22c55e',
  },
  textoBotaoMissao: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
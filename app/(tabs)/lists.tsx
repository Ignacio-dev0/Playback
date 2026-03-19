import React, { useState, useContext, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Modal, TextInput, Alert } from 'react-native';
import { PlusSquare, ListMusic, ChevronRight, X } from 'lucide-react-native';
import api from '../../services/api';
import { AuthContext } from '../../services/AuthContext';
import { useFocusEffect } from 'expo-router';

export default function ListsScreen() {
    const [lists, setLists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalVisible, setModalVisible] = useState(false);
    const [newListName, setNewListName] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const { user } = useContext(AuthContext);

    useFocusEffect(
        useCallback(() => {
            if (user) {
                fetchLists();
            }
        }, [user])
    );

    const fetchLists = async () => {
        try {
            const response = await api.get(`/lists/user/${user.id}`);
            setLists(response.data);
        } catch (error) {
            console.error('Error fetching lists:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateList = async () => {
        if (!newListName.trim()) return;
        setIsCreating(true);
        try {
            await api.post('/lists', {
                user_id: user.id,
                title: newListName.trim()
            });
            setNewListName('');
            setModalVisible(false);
            fetchLists();
        } catch (error) {
            Alert.alert('Error', 'No se pudo crear la lista');
        } finally {
            setIsCreating(false);
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity style={styles.listItem}>
            <View style={styles.listIconBox}>
                <ListMusic color="#fff" size={24} />
            </View>
            <View style={styles.listInfo}>
                <Text style={styles.listTitle}>{item.title}</Text>
                <Text style={styles.listStats}>{item.items_count || 0} canciones/álbumes</Text>
            </View>
            <ChevronRight color="#555" size={24} />
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Tus Listas</Text>
                <TouchableOpacity style={styles.createBtn} onPress={() => setModalVisible(true)}>
                    <PlusSquare color="#00ff88" size={24} />
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#00ff88" style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={lists}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                    ListEmptyComponent={<Text style={styles.emptyText}>Aún no tienes listas publicadas.</Text>}
                />
            )}

            <Modal visible={isModalVisible} animationType="fade" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Nueva Lista</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <X color="#888" size={24} />
                            </TouchableOpacity>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre de la lista"
                            placeholderTextColor="#666"
                            value={newListName}
                            onChangeText={setNewListName}
                            autoFocus
                        />
                        <TouchableOpacity
                            style={[styles.saveBtn, isCreating && { opacity: 0.5 }]}
                            onPress={handleCreateList}
                            disabled={isCreating}
                        >
                            <Text style={styles.saveBtnText}>
                                {isCreating ? 'Guardando...' : 'Crear'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#1A1A1A',
        borderBottomWidth: 1,
        borderBottomColor: '#333'
    },
    headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    createBtn: { padding: 4 },
    listContainer: { padding: 16 },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        marginBottom: 12,
        padding: 16,
        borderRadius: 8
    },
    listIconBox: {
        width: 48,
        height: 48,
        borderRadius: 8,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16
    },
    listInfo: { flex: 1 },
    listTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    listStats: { color: '#888', fontSize: 14 },
    emptyText: { color: '#888', textAlign: 'center', marginTop: 40, fontSize: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#1E1E1E', borderRadius: 12, padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    input: { backgroundColor: '#121212', color: '#fff', borderRadius: 8, padding: 16, fontSize: 16, marginBottom: 20, borderWidth: 1, borderColor: '#333' },
    saveBtn: { backgroundColor: '#00ff88', borderRadius: 8, padding: 16, alignItems: 'center' },
    saveBtnText: { color: '#000', fontSize: 16, fontWeight: 'bold' }
});

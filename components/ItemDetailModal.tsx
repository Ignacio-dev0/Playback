import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Modal, TextInput, Alert, ScrollView } from 'react-native';
import { Star, X, ListPlus } from 'lucide-react-native';
import api from '../services/api';
import { AuthContext } from '../services/AuthContext';
import { useContext, useEffect } from 'react';

export default function ItemDetailModal({ visible, item, onClose }: { visible: boolean, item: any, onClose: () => void }) {
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { user } = useContext(AuthContext);
    const [lists, setLists] = useState<any[]>([]);
    const [isListModalVisible, setListModalVisible] = useState(false);

    useEffect(() => {
        if (user && visible) {
            fetchLists();
        }
    }, [user, visible]);

    const fetchLists = async () => {
        try {
            const response = await api.get(`/lists/user/${user.id}`);
            setLists(response.data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleAddToList = async (listId: string) => {
        try {
            await api.post(`/lists/${listId}/items`, { item_id: item.id });
            Alert.alert('Éxito', '¡Canción añadida a tu lista!');
            setListModalVisible(false);
        } catch (e: any) {
            if (e.response?.data?.error === 'Item already in list') {
                Alert.alert('Aviso', 'Esta canción ya está en la lista.');
            } else {
                Alert.alert('Error', 'No se pudo añadir a la lista.');
            }
        }
    };

    if (!item) return null;

    const handleLogListen = async () => {
        if (!user) {
            Alert.alert('Acceso denegado', 'Por favor inicia sesión para guardar música.');
            return;
        }

        setIsSubmitting(true);
        try {
            // 1. Registrar el Listen usando `user.id` real
            await api.post('/listens', {
                user_id: user.id,
                item_id: item.id, // ID interno de base de datos Postgres (UUID)
                listened_at: new Date().toISOString().split('T')[0],
                is_relisten: false
            });

            // 2. Si hay review/rating, agregarlo
            if (rating > 0 || review.trim().length > 0) {
                await api.post('/reviews', {
                    user_id: user.id,
                    item_id: item.id,
                    rating: rating > 0 ? rating : null,
                    review_text: review
                });
            }

            Alert.alert('Éxito', '¡Añadido a tu diario musical!');
            onClose();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'No se pudo guardar la escucha');
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStars = () => {
        return (
            <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity key={star} onPress={() => setRating(star)}>
                        <Star
                            size={32}
                            color={star <= rating ? '#00ff88' : '#333'}
                            fill={star <= rating ? '#00ff88' : 'transparent'}
                        />
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="formSheet">
            <View style={styles.modalContainer}>
                <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                    <X color="#fff" size={28} />
                </TouchableOpacity>

                <ScrollView contentContainerStyle={styles.content}>
                    <Image source={{ uri: item.cover_art_url }} style={styles.coverLarge} />

                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.artist}>{item.artist_name} • {item.release_year}</Text>

                    <TouchableOpacity style={styles.addToListBtn} onPress={() => setListModalVisible(true)}>
                        <ListPlus color="#00ff88" size={20} />
                        <Text style={styles.addToListText}>Añadir a una lista...</Text>
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <Text style={styles.sectionTitle}>Calificar</Text>
                    {renderStars()}

                    <Text style={styles.sectionTitle}>Reseña (Opcional)</Text>
                    <TextInput
                        style={styles.reviewInput}
                        placeholder="¿Qué te pareció?"
                        placeholderTextColor="#666"
                        multiline
                        numberOfLines={4}
                        value={review}
                        onChangeText={setReview}
                    />

                    <TouchableOpacity
                        style={[styles.saveBtn, isSubmitting && { opacity: 0.5 }]}
                        onPress={handleLogListen}
                        disabled={isSubmitting}
                    >
                        <Text style={styles.saveBtnText}>
                            {isSubmitting ? 'Guardando...' : 'Guardar en Diario'}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            {/* Sub-modal for Lists */}
            <Modal visible={isListModalVisible} animationType="fade" transparent={true}>
                <View style={styles.listModalOverlay}>
                    <View style={styles.listModalContent}>
                        <View style={styles.listModalHeader}>
                            <Text style={styles.listModalTitle}>Selecciona una lista</Text>
                            <TouchableOpacity onPress={() => setListModalVisible(false)}>
                                <X color="#888" size={24} />
                            </TouchableOpacity>
                        </View>
                        {lists.length === 0 ? (
                            <Text style={styles.emptyListsText}>No tienes listas creadas aún.</Text>
                        ) : (
                            <ScrollView style={{ maxHeight: 300 }}>
                                {lists.map((l) => (
                                    <TouchableOpacity
                                        key={l.id}
                                        style={styles.listItemBtn}
                                        onPress={() => handleAddToList(l.id)}
                                    >
                                        <Text style={styles.listItemText}>{l.title}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalContainer: { flex: 1, backgroundColor: '#121212', padding: 20 },
    closeBtn: { alignSelf: 'flex-end', paddingBottom: 10 },
    content: { alignItems: 'center', paddingBottom: 40 },
    coverLarge: { width: 220, height: 220, borderRadius: 8, marginBottom: 20 },
    title: { color: '#fff', fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
    artist: { color: '#bbb', fontSize: 16, marginTop: 4, textAlign: 'center' },
    divider: { width: '100%', height: 1, backgroundColor: '#333', marginVertical: 24 },
    sectionTitle: { color: '#fff', fontSize: 18, alignSelf: 'flex-start', marginBottom: 12, fontWeight: '600' },
    starsContainer: { flexDirection: 'row', gap: 8, marginBottom: 24, alignSelf: 'flex-start' },
    reviewInput: {
        width: '100%',
        backgroundColor: '#1E1E1E',
        color: '#fff',
        borderRadius: 8,
        padding: 12,
        minHeight: 100,
        textAlignVertical: 'top',
        marginBottom: 30
    },
    saveBtn: {
        backgroundColor: '#00ff88',
        width: '100%',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center'
    },
    saveBtnText: { color: '#000', fontSize: 16, fontWeight: 'bold' },
    addToListBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 12, backgroundColor: '#1E1E1E', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#333' },
    addToListText: { color: '#00ff88', marginLeft: 8, fontWeight: 'bold' },
    listModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
    listModalContent: { backgroundColor: '#1A1A1A', borderRadius: 12, padding: 20 },
    listModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    listModalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    emptyListsText: { color: '#888', textAlign: 'center', paddingVertical: 20 },
    listItemBtn: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#333' },
    listItemText: { color: '#fff', fontSize: 16 }
});

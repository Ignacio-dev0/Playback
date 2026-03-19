import React, { useState, useContext, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Alert, Modal, TextInput, Image } from 'react-native';
import api from '../../services/api';
import { User, LogOut, Edit2, X } from 'lucide-react-native';
import { AuthContext } from '../../services/AuthContext';
import { useFocusEffect } from 'expo-router';

export default function ProfileScreen() {
    const [profileData, setProfileData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { user, logout } = useContext(AuthContext);

    // Edit Profile States
    const [isEditModalVisible, setEditModalVisible] = useState(false);
    const [editBio, setEditBio] = useState('');
    const [editAvatar, setEditAvatar] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const handleLogout = () => {
        Alert.alert(
            "Cerrar Sesión",
            "¿Estás seguro que deseas salir?",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Salir", onPress: logout, style: "destructive" }
            ]
        );
    };

    useFocusEffect(
        useCallback(() => {
            if (user) {
                fetchProfile();
            }
        }, [user])
    );

    const fetchProfile = async () => {
        try {
            const response = await api.get(`/social/profile/${user.id}`);
            setProfileData(response.data);
            setEditBio(response.data.user?.bio || '');
            setEditAvatar(response.data.user?.avatar_url || '');
        } catch (error) {
            console.log('Using fallback profile data due to missing DB user records', error);
            // Si el backend falla por ser usuario nuevo (no hay listens/reviews), le armamos la estructura base
            setProfileData({
                user: { username: user.username, created_at: new Date().toISOString() },
                stats: { total_listens: 0, total_reviews: 0, total_lists: 0 }
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            await api.put(`/social/profile/${user.id}`, {
                bio: editBio,
                avatar_url: editAvatar
            });
            Alert.alert('Éxito', 'Perfil actualizado con éxito');
            setEditModalVisible(false);
            fetchProfile(); // refresh data
        } catch (error) {
            console.error('Failed to update profile:', error);
            Alert.alert('Error', 'No se pudo actualizar el perfil');
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#00ff88" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <LogOut color="#ff4444" size={24} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.editButton} onPress={() => setEditModalVisible(true)}>
                    <Edit2 color="#00ff88" size={24} />
                </TouchableOpacity>
                <View style={[styles.avatarPlaceholder, profileData?.user?.avatar_url && { backgroundColor: 'transparent' }]}>
                    {profileData?.user?.avatar_url ? (
                        <Image source={{ uri: profileData.user.avatar_url }} style={styles.avatarImage} />
                    ) : (
                        <User size={40} color="#fff" />
                    )}
                </View>
                <Text style={styles.username}>@{profileData?.user?.username || user?.username}</Text>
                <Text style={styles.bio}>{profileData?.user?.bio || "Melómano, entusiasta de la música."}</Text>
            </View>

            <View style={styles.statsContainer}>
                <View style={styles.statBox}>
                    <Text style={styles.statNumber}>{profileData?.stats?.total_listens || 0}</Text>
                    <Text style={styles.statLabel}>ESCUCHAS</Text>
                </View>
                <View style={styles.statBox}>
                    <Text style={styles.statNumber}>{profileData?.stats?.total_reviews || 0}</Text>
                    <Text style={styles.statLabel}>RESEÑAS</Text>
                </View>
                <View style={styles.statBox}>
                    <Text style={styles.statNumber}>{profileData?.stats?.total_lists || 0}</Text>
                    <Text style={styles.statLabel}>LISTAS</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Tus Favoritos (Top 4)</Text>
                <View style={styles.favoritesGrid}>
                    {/* Mock Top 4 Albums a la Letterboxd */}
                    <View style={styles.favBox}><Text style={styles.favBoxText}>1</Text></View>
                    <View style={styles.favBox}><Text style={styles.favBoxText}>2</Text></View>
                    <View style={styles.favBox}><Text style={styles.favBoxText}>3</Text></View>
                    <View style={styles.favBox}><Text style={styles.favBoxText}>4</Text></View>
                </View>
            </View>

            {/* Edit Profile Modal */}
            <Modal visible={isEditModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Editar Perfil</Text>
                            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                                <X color="#888" size={24} />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.inputLabel}>URL de foto de perfil</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="https://ejemplo.com/foto.jpg"
                            placeholderTextColor="#666"
                            value={editAvatar}
                            onChangeText={setEditAvatar}
                        />

                        <Text style={styles.inputLabel}>Biografía</Text>
                        <TextInput
                            style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
                            placeholder="Cuenta algo sobre ti..."
                            placeholderTextColor="#666"
                            multiline
                            value={editBio}
                            onChangeText={setEditBio}
                        />

                        <TouchableOpacity
                            style={[styles.saveBtn, isSaving && { opacity: 0.5 }]}
                            onPress={handleSaveProfile}
                            disabled={isSaving}
                        >
                            <Text style={styles.saveBtnText}>
                                {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    centerContainer: { flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' },
    header: { alignItems: 'center', paddingVertical: 30, borderBottomWidth: 1, borderBottomColor: '#222', position: 'relative' },
    logoutButton: { position: 'absolute', top: 20, right: 20, padding: 8 },
    editButton: { position: 'absolute', top: 20, left: 20, padding: 8 },
    avatarPlaceholder: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#333', justifyContent: 'center', alignItems: 'center', marginBottom: 16, overflow: 'hidden' },
    avatarImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    username: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
    bio: { color: '#bbb', fontSize: 14, textAlign: 'center', paddingHorizontal: 20 },
    statsContainer: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#222' },
    statBox: { alignItems: 'center' },
    statNumber: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
    statLabel: { color: '#888', fontSize: 10, letterSpacing: 1 },
    section: { padding: 20 },
    sectionTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 16, borderLeftWidth: 3, borderLeftColor: '#00ff88', paddingLeft: 8 },
    favoritesGrid: { flexDirection: 'row', justifyContent: 'space-between' },
    favBox: { width: '23%', aspectRatio: 1, backgroundColor: '#222', borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
    favBoxText: { color: '#444', fontSize: 24, fontWeight: 'bold' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#1A1A1A', borderRadius: 12, padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    inputLabel: { color: '#bbb', marginBottom: 8, fontSize: 14 },
    input: { backgroundColor: '#121212', color: '#fff', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 20, borderWidth: 1, borderColor: '#333' },
    saveBtn: { backgroundColor: '#00ff88', borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 10 },
    saveBtnText: { color: '#000', fontSize: 16, fontWeight: 'bold' }
});

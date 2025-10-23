'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Plus, Edit, Trash2, Search, FileText, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useContent } from '@/hooks/use-admin-data';
import { ContentForm } from '@/components/admin/content-form';
import { useToast } from '@/hooks/use-toast';

const statusColors = {
  PUBLISHED: 'default',
  DRAFT: 'secondary',
  ARCHIVED: 'outline',
} as const;

const typeIcons = {
  PAGE: FileText,
  POST: FileText,
  SERVICE: FileText,
  GALLERY: ImageIcon,
} as const;

const statusLabels = {
  PUBLISHED: 'Dipublikasi',
  DRAFT: 'Draft',
  ARCHIVED: 'Diarsipkan',
} as const;

const typeLabels = {
  PAGE: 'Halaman',
  POST: 'Artikel',
  SERVICE: 'Layanan',
  GALLERY: 'Galeri',
} as const;

export default function ContentPage() {
  const { content, loading, error, refetch } = useContent();
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const { toast } = useToast();

  const filteredContent = content.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus konten "${title}"?`)) {
      return;
    }

    setDeleteLoading(id);
    try {
      const response = await fetch(`/api/admin/content/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete content');
      }

      toast({
        title: 'Berhasil',
        description: 'Konten berhasil dihapus',
      });
      
      refetch();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Gagal menghapus konten',
        variant: 'destructive',
      });
    } finally {
      setDeleteLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Memuat konten...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">Error: {error}</p>
        <Button onClick={refetch}>Coba Lagi</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manajemen Konten</h1>
          <p className="text-muted-foreground">
            Kelola halaman, artikel, dan konten website
          </p>
        </div>
        <ContentForm mode="create" onSuccess={refetch} />
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari konten..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <Badge variant="outline">
          {filteredContent.length} konten
        </Badge>
      </div>

      <div className="grid gap-6">
        {filteredContent.map((item) => {
          const IconComponent = typeIcons[item.type as keyof typeof typeIcons];
          
          return (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2 flex-wrap">
                      <IconComponent className="h-5 w-5" />
                      {item.title}
                      <Badge variant={statusColors[item.status as keyof typeof statusColors]}>
                        {statusLabels[item.status as keyof typeof statusLabels]}
                      </Badge>
                      {item.featured && (
                        <Badge variant="outline">Unggulan</Badge>
                      )}
                    </CardTitle>
                    {item.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <ContentForm 
                      mode="edit" 
                      content={item} 
                      onSuccess={refetch} 
                    />
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDelete(item.id, item.title)}
                      disabled={deleteLoading === item.id}
                    >
                      {deleteLoading === item.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <div className="flex gap-4 flex-wrap">
                    <span className="font-mono">/{item.slug}</span>
                    <span>{typeLabels[item.type as keyof typeof typeLabels]}</span>
                    <span>Urutan: {item.order}</span>
                    {item.creator && (
                      <span>Oleh: {item.creator.name}</span>
                    )}
                  </div>
                  <span>
                    {new Date(item.updatedAt).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredContent.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-sm font-semibold">
            {searchQuery ? 'Tidak ada konten yang cocok' : 'Belum ada konten'}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchQuery 
              ? 'Coba ubah kata kunci pencarian Anda.'
              : 'Mulai dengan membuat konten pertama Anda.'
            }
          </p>
          {!searchQuery && (
            <div className="mt-6">
              <ContentForm mode="create" onSuccess={refetch} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
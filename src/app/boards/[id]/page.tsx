'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Layout from '@/components/Layout';
import Board from '@/components/Board';
import CardModal from '@/components/CardModal';
import { useAppStore, Board as BoardType } from '@/lib/store';

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
}

export default function BoardPage() {
  const params = useParams();
  const id = params.id as string;
  const { currentBoard, fetchBoard, isLoading, error } = useAppStore();

  useEffect(() => {
    if (id) {
      fetchBoard(id);
    }
  }, [id, fetchBoard]);

  if (isLoading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  if (error || !currentBoard) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-full space-y-4">
          <h1 className="text-2xl font-bold text-gray-800">Board not found</h1>
          <p className="text-gray-600">The board you are looking for does not exist or you do not have permission to view it.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="h-full overflow-hidden">
        <Board board={currentBoard} />
        <CardModal />
      </div>
    </Layout>
  );
}
